"use server";

import prisma from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { protectAction, safeAuth } from "@/lib/rbac";

export async function updateGymProfile(formData: {
    name: string;
    address?: string;
    contact?: string;
    email?: string;
    logo?: string;
}, bypassPermissions = false) {
    const { userId, orgId } = await auth();
    const user = await currentUser();

    if (!userId) throw new Error("Authentication failed: No User ID found. Please sign in again.");
    if (!user) throw new Error("Authentication failed: Could not fetch user details.");

    // In multi-tenant apps, we require an Organization.
    if (!orgId) {
        throw new Error("Missing Organization: Please ensure you have created or selected an Organization in Clerk before setting up a gym.");
    }

    // Check if the gym exists
    const existingGym = await prisma.gym.findUnique({
        where: { id: orgId }
    });

    // If gym exists, enforce permissions. 
    // If it doesn't exist, we permit the first user to create it and become OWNER.
    // Also skip if bypassPermissions is true.
    if (existingGym && !bypassPermissions) {
        await protectAction("MANAGE_GYM");
    }

    // 1. Upsert Gym
    const gym = await prisma.gym.upsert({
        where: { id: orgId },
        update: {
            name: formData.name,
            address: formData.address,
            contact: formData.contact,
            email: formData.email,
            logo: formData.logo,
        },
        create: {
            id: orgId,
            name: formData.name,
            address: formData.address,
            contact: formData.contact,
            email: formData.email || user.emailAddresses[0]?.emailAddress,
            logo: formData.logo,
        },
    });

    // 2. Ensure the creator is added as OWNER in the Staff table
    // Handle complex upsert: email is unique. 
    // If a staff exists with this email but different ID (unlikely in Clerk but possible in bad data), update it?
    // Better: Find by ID first.

    // We try to upsert by ID. But if `create` fails due to email constraint (another ID has this email), we must handle it.
    const userEmail = user.emailAddresses[0]?.emailAddress;
    if (!userEmail) throw new Error("No email found for user");

    const existingStaffByEmail = await prisma.staff.findUnique({
        where: { email: userEmail }
    });

    if (existingStaffByEmail && existingStaffByEmail.id !== userId) {
        // Edge case: Email exists on another ID. 
        // We should update the OLD record to point to the NEW ID? Or just fail?
        // Since ID usually comes from Clerk, this implies a mismatch. 
        // Let's assume the user is valid and update the existing record's ID to the new one?
        // Prisma doesn't allow changing ID easily if there are relations.
        // Safer: Update the existing record to match the current user details.

        // However, the `id` field is the Clerk ID. If the email matches but ID differs, it means:
        // A) We manually created a "Staff" with a placeholder ID (e.g. from Super Admin invite) and now they are logging in with real Clerk ID.
        // THIS IS THE LIKELY SCENARIO for "Invite" flow!

        // Fix: Migrate the record to the new Clerk ID.
        // We delete the old placeholder record and create a new one with the real ID?
        // Or we update the ID? (Not allowed by Prisma easily).
        // Best: Delete old, Create new. (Assuming no cascading data loss we care about yet, OR we migrate relations).

        // Since "Staff" might be linked to schedules, we should start a transaction if we delete.
        // But for now, let's just update the ID if possible (Prisma update 'id' is possible if no foreign key constraints block it).

        // Let's try to update the ID.
        try {
            await prisma.staff.update({
                where: { email: userEmail },
                data: {
                    id: userId,
                    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Gym Owner",
                    role: "OWNER",
                    gymId: orgId
                }
            });
        } catch (e) {
            // If updating ID fails (relations), keep old ID? No, we need Clerk ID for auth.
            // Delete old and create new is safer for Auth, but loses history.
            // Given this is onboarding, history is likely empty.
            await prisma.staff.delete({ where: { email: userEmail } });
            await prisma.staff.create({
                data: {
                    id: userId,
                    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Gym Owner",
                    email: userEmail,
                    role: "OWNER",
                    gymId: orgId
                }
            });
        }
    } else {
        // Standard Upsert
        await prisma.staff.upsert({
            where: { id: userId },
            update: {
                role: "OWNER",
                gymId: orgId
            },
            create: {
                id: userId,
                name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Gym Owner",
                email: userEmail,
                role: "OWNER",
                gymId: orgId
            },
        });
    }

    revalidatePath("/admin");
    revalidatePath("/admin/settings");
    return gym;
}


export async function getGymProfile() {
    try {
        const { userId, orgId } = await safeAuth();
        if (!userId) return null;

        // 1. If we have a Clerk Org ID, use it (Primary for Admin/Owners)
        if (orgId) {
            const gym = await prisma.gym.findUnique({
                where: { id: orgId },
            });
            if (gym) return gym;
        }

        // 2. Fallback: Check if this user is a Staff member by ID
        const staffById = await prisma.staff.findUnique({
            where: { id: userId },
            include: { gym: true }
        });
        if (staffById?.gym) return staffById.gym;

        // 3. Fallback: Check if this user is a Member by Clerk ID
        const memberById = await prisma.member.findFirst({
            where: { clerkId: userId },
            include: { gym: true }
        });
        if (memberById?.gym) return memberById.gym;

        // 4. Last Resort: Use Email (fetch from Clerk if available)
        const user = await currentUser();
        const email = user?.emailAddresses[0]?.emailAddress;
        if (email) {
            const staffByEmail = await prisma.staff.findUnique({
                where: { email },
                include: { gym: true }
            });
            if (staffByEmail?.gym) return staffByEmail.gym;

            const memberByEmail = await prisma.member.findFirst({
                where: { email },
                include: { gym: true }
            });
            if (memberByEmail?.gym) return memberByEmail.gym;
        }

        return null;
    } catch (e) {
        console.error("Error in getGymProfile:", e);
        return null;
    }
}

export async function updateGymPaymentSettings(data: {
    razorpayEnabled: boolean;
    razorpayKeyId?: string;
    razorpayKeySecret?: string;
    upiId?: string;
    paymentProvider: "RAZORPAY" | "MANUAL_UPI" | "NONE";
}) {
    const { userId, orgId } = await safeAuth();
    if (!orgId) throw new Error("No organization selected. Please ensure you are logged into a gym organization.");

    await protectAction("MANAGE_GYM");

    // Verify gym exists first
    const gym = await prisma.gym.findUnique({ where: { id: orgId } });
    if (!gym) {
        console.error(`Gym not found for orgId: ${orgId}`);
        throw new Error(`Gym configuration not found. Please contact support. (ID: ${orgId})`);
    }

    // Build update object carefully
    const gymUpdate = {
        paymentProvider: data.paymentProvider,
        razorpayEnabled: data.paymentProvider === "RAZORPAY",
        razorpayKeyId: data.razorpayKeyId || null,
        razorpayKeySecret: data.razorpayKeySecret || null,
        upiId: data.upiId || null
    };

    console.log(`[PaymentSettings] Updating gym ${orgId} with:`, JSON.stringify(gymUpdate, null, 2));

    try {
        await prisma.gym.update({
            where: { id: orgId },
            data: gymUpdate
        });
    } catch (error: any) {
        console.error("[PaymentSettings] Prisma update failed:", error);
        // Throw a user-friendly error with the actual Prisma message for diagnostic
        throw new Error(`Prisma Update Error: ${error.message || "Unknown Error"}. Please restart the dev server if you just updated the schema.`);
    }

    revalidatePath("/admin/settings");
}
