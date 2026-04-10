import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const { staffId, token, clerkUserId } = await request.json();

        if (!staffId || !token || !clerkUserId) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Verify token and update staff record
        const staff = await prisma.staff.findUnique({
            where: { id: staffId }
        });

        if (!staff || staff.invitationToken !== token) {
            return NextResponse.json(
                { error: "Invalid invitation token" },
                { status: 400 }
            );
        }

        if (staff.invitationAcceptedAt) {
            return NextResponse.json(
                { error: "Invitation already accepted" },
                { status: 400 }
            );
        }

        // Update staff record with Clerk user ID and mark as accepted
        await prisma.staff.update({
            where: { id: staffId },
            data: {
                id: clerkUserId, // Update ID to Clerk User ID
                invitationAcceptedAt: new Date(),
                invitationToken: null, // Clear the token
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error accepting invitation:", error);
        return NextResponse.json(
            { error: "Failed to accept invitation" },
            { status: 500 }
        );
    }
}
