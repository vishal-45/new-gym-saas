"use server";

import prisma from "@/lib/prisma";
import { protectSuperAdmin, protectAction, safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function createTicket(data: {
    subject: string;
    message: string;
    priority: "LOW" | "HIGH" | "MEDIUM" | "URGENT";
}) {
    const { userId, orgId } = await safeAuth();
    if (!userId || !orgId) throw new Error("Unauthorized");

    await protectAction("MANAGE_GYM");

    const ticket = await prisma.supportTicket.create({
        data: {
            subject: data.subject,
            message: data.message,
            priority: data.priority,
            gymId: orgId,
            creatorId: userId,
        }
    });

    revalidatePath("/admin/support");
    return { success: true, ticket };
}

export async function getGymTickets() {
    const { orgId } = await safeAuth();
    if (!orgId) return [];

    return await prisma.supportTicket.findMany({
        where: { gymId: orgId },
        orderBy: { createdAt: 'desc' }
    });
}

export async function getAllTickets() {
    await protectSuperAdmin();

    return await prisma.supportTicket.findMany({
        include: {
            gym: {
                select: { name: true }
            },
            creator: {
                select: { name: true, email: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
}

export async function updateTicketStatus(ticketId: string, status: string, adminNotes?: string) {
    await protectSuperAdmin();

    const ticket = await prisma.supportTicket.update({
        where: { id: ticketId },
        data: {
            status,
            adminNotes
        }
    });

    revalidatePath("/super-admin/support");
    return { success: true, ticket };
}
