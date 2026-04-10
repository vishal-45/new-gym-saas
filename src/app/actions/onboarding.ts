"use server";

import prisma from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function onboardGym(gymName: string) {
    const { userId, orgId } = await auth();
    const user = await currentUser();

    if (!userId || !orgId || !user) {
        throw new Error("Missing authentication context");
    }

    // 1. Create the Gym record if it doesn't exist
    const gym = await prisma.gym.upsert({
        where: { id: orgId },
        update: { name: gymName },
        create: {
            id: orgId,
            name: gymName,
            email: user.emailAddresses[0]?.emailAddress,
        },
    });

    // 2. Create the Staff record as OWNER for the person who onboarded it
    const userEmail = user.emailAddresses[0]?.emailAddress;

    // Check if staff already exists with this email
    const existingStaff = await prisma.staff.findUnique({
        where: { email: userEmail }
    });

    if (existingStaff) {
        // Update existing staff record
        await prisma.staff.update({
            where: { id: existingStaff.id },
            data: {
                id: userId, // Update to Clerk user ID
                name: `${user.firstName} ${user.lastName}`,
                role: "OWNER",
                gymId: orgId
            }
        });
    } else {
        // Create new staff record
        await prisma.staff.create({
            data: {
                id: userId,
                name: `${user.firstName} ${user.lastName}`,
                email: userEmail,
                role: "OWNER",
                gymId: orgId
            }
        });
    }

    // 3. Cleanup: If this user had any previous "pending" gyms (created by Super Admin with temp IDs), delete them.
    // This handles the case where Super Admin invited them, but they created a fresh Clerk Org.
    // We prioritize the Clerk Org as the source of truth.
    // Identify pending gyms by email AND id != orgId
    if (user.emailAddresses[0]?.emailAddress) {
        const pendingGyms = await prisma.gym.findMany({
            where: {
                email: user.emailAddresses[0].emailAddress,
                id: { not: orgId } // Don't delete the one we just upserted!
            }
        });

        for (const pg of pendingGyms) {
            // Delete related records first (cascade manual if needed)
            await prisma.$transaction([
                prisma.staff.deleteMany({ where: { gymId: pg.id } }),
                prisma.gym.delete({ where: { id: pg.id } })
            ]);
        }
    }

    revalidatePath("/admin");
    return gym;
}
