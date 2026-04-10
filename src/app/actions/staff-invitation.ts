"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { sendTrainerInvitation } from "@/lib/email";
import { randomBytes } from "crypto";

export async function createStaffWithInvitation(formData: FormData) {
    const { userId, orgId } = await auth();

    if (!userId || !orgId) {
        return { success: false, error: "Unauthorized" };
    }

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const role = formData.get("role") as string;

    if (!name || !email || !role) {
        return { success: false, error: "Missing required fields" };
    }

    try {
        // Check if email already exists
        const existingStaff = await prisma.staff.findUnique({
            where: { email }
        });

        if (existingStaff) {
            return { success: false, error: "A staff member with this email already exists" };
        }

        // Generate unique invitation token
        const invitationToken = randomBytes(32).toString('hex');

        // Get gym details
        const gym = await prisma.gym.findUnique({
            where: { id: orgId }
        });

        if (!gym) {
            return { success: false, error: "Gym not found" };
        }

        // Create staff member with invitation token
        const staff = await prisma.staff.create({
            data: {
                name,
                email,
                phone: phone || null,
                role,
                gymId: orgId,
                invitationToken,
                invitationSentAt: new Date(),
            },
        });

        // Send invitation email
        const emailResult = await sendTrainerInvitation(
            email,
            name,
            gym.name,
            invitationToken
        );

        if (!emailResult.success) {
            // Delete the staff member if email fails
            // await prisma.staff.delete({ where: { id: staff.id } });
            console.log("Email failed (likely dev mode), but keeping staff record for manual invite retrieval.");
            return {
                success: true,
                message: "Trainer created! Email failed (check console for link), but you can manually invite them."
            };
        }

        return {
            success: true,
            message: `Invitation sent to ${email}! They will receive an email to set up their account.`
        };
    } catch (error: any) {
        console.error("Error creating staff:", error);
        return { success: false, error: error.message || "Failed to create staff member" };
    }
}

export async function resendStaffInvitation(staffId: string) {
    const { userId, orgId } = await auth();

    if (!userId || !orgId) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const staff = await prisma.staff.findUnique({
            where: { id: staffId },
            include: { gym: true }
        });

        if (!staff || staff.gymId !== orgId) {
            return { success: false, error: "Staff member not found" };
        }

        if (staff.invitationAcceptedAt) {
            return { success: false, error: "This invitation has already been accepted" };
        }

        // Generate new invitation token
        const invitationToken = randomBytes(32).toString('hex');

        // Update staff with new token
        await prisma.staff.update({
            where: { id: staffId },
            data: {
                invitationToken,
                invitationSentAt: new Date(),
            },
        });

        // Resend invitation email
        const emailResult = await sendTrainerInvitation(
            staff.email,
            staff.name,
            staff.gym.name,
            invitationToken
        );

        if (!emailResult.success) {
            return { success: false, error: "Failed to send invitation email" };
        }

        return { success: true, message: "Invitation resent successfully!" };
    } catch (error: any) {
        console.error("Error resending invitation:", error);
        return { success: false, error: error.message || "Failed to resend invitation" };
    }
}
