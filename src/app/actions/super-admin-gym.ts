"use server";

import prisma from "@/lib/prisma";
import { protectSuperAdmin } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { logGlobalActivity } from "./super-admin";

/**
 * Creates a new gym directly from the Super Admin dashboard.
 * This is useful for manual onboarding by admins.
 */
export async function createGym(formData: FormData) {
    await protectSuperAdmin();

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const ownerName = formData.get("ownerName") as string;
    const ownerEmail = formData.get("ownerEmail") as string;

    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");
    const client = await clerkClient();

    // 1. Create Clerk Organization
    // The Super Admin will be the initial creator/owner of the Org in Clerk
    const organization = await client.organizations.createOrganization({
        name,
        createdBy: userId, // Super Admin creates it
    });

    const newGymId = organization.id;

    // 2. Create DB Record (Gym) using the REAL Clerk Org ID
    // We do NOT create the Staff (Owner) record yet because we don't know their User ID.
    // They needs to accept the invite first.
    await prisma.gym.create({
        data: {
            id: newGymId,
            name: name,
            email: email,
            // We can optionally track who the 'intended' owner is, but for now we rely on the invite.
        }
    });

    // 3. Send Invitation
    // This sends an email to the gym owner to join this specific Organization
    await client.organizations.createOrganizationInvitation({
        organizationId: newGymId,
        emailAddress: ownerEmail,
        role: "org:admin",
        inviterUserId: userId,
        redirectUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL || "http://localhost:3000",
    });

    // 4. Log the activity
    await logGlobalActivity({
        type: "GYM_CREATED",
        message: `New gym "${name}" created by Super Admin`,
        gymId: newGymId,
        gymName: name
    });

    revalidatePath("/super-admin");
    return { success: true, gymId: newGymId };
}
