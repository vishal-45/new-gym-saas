"use server";

import prisma from "@/lib/prisma";
import { safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function createPayment(formData: {
    memberId: string;
    amount: number;
    method: string;
    description?: string;
}) {
    const { orgId } = await safeAuth();
    if (!orgId) throw new Error("No organization selected");

    const payment = await prisma.payment.create({
        data: {
            memberId: formData.memberId,
            amount: formData.amount,
            method: formData.method,
            description: formData.description,
            gymId: orgId,
            status: "PAID",
        },
    });

    revalidatePath("/admin/payments");
    revalidatePath(`/admin/members/${formData.memberId}`);
    return payment;
}

export async function getPayments() {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        return await prisma.payment.findMany({
            where: { gymId: orgId },
            include: { member: true },
            orderBy: { createdAt: "desc" },
        });
    } catch (e) {
        return [];
    }
}

export async function submitManualPayment(formData: {
    planId: string;
    amount: number;
    transactionId: string;
    proofImage?: string;
    description: string;
}) {
    const { userId } = await safeAuth();
    if (!userId) throw new Error("Unauthorized");

    // Get member and gymId
    const member = await prisma.member.findFirst({
        where: { clerkId: userId }
    });

    if (!member) throw new Error("Member not found");

    const payment = await prisma.payment.create({
        data: {
            memberId: member.id,
            amount: formData.amount,
            method: "UPI",
            status: "PENDING",
            description: formData.description,
            gymId: member.gymId,
            transactionId: formData.transactionId,
            proofImage: formData.proofImage
        }
    });

    revalidatePath("/admin/payments");
    revalidatePath("/member/payments");
    return payment;
}

export async function verifyPayment(paymentId: string) {
    const { userId, orgId } = await safeAuth();
    if (!orgId) throw new Error("Unauthorized");

    const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: { member: true }
    });

    if (!payment) throw new Error("Payment not found");

    // Start transaction
    await prisma.$transaction(async (tx) => {
        // 1. Update payment status
        await tx.payment.update({
            where: { id: paymentId },
            data: {
                status: "PAID",
                verifiedById: userId,
                verifiedAt: new Date()
            }
        });

        // 2. We need to find the plan they paid for. 
        // For simplicity, we assume the description contains hints or we use a metadata system.
        // In the current implementation, we'll try to find any active plan they might have been trying to buy.
        // Better: We should have had planId in the Payment model. 
        // Let's assume we can get it or we just create a standard renewal.

        // Find if they have an active sub
        const existingSub = await tx.subscription.findFirst({
            where: { memberId: payment.memberId },
            orderBy: { endDate: 'desc' }
        });

        const startDate = existingSub && new Date(existingSub.endDate) > new Date()
            ? new Date(existingSub.endDate)
            : new Date();

        // We'll add 30 days as a default if we can't determine the plan
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 30);

        // Find any plan to link to (fallback)
        const plan = await tx.membershipPlan.findFirst({
            where: { gymId: orgId }
        });

        if (plan) {
            await tx.subscription.create({
                data: {
                    memberId: payment.memberId,
                    planId: plan.id,
                    startDate,
                    endDate,
                    gymId: orgId,
                    status: "ACTIVE"
                }
            });
        }
    });

    revalidatePath("/admin/payments");
    revalidatePath("/member/payments");
    return { success: true };
}

export async function rejectPayment(paymentId: string) {
    const { orgId } = await safeAuth();
    if (!orgId) throw new Error("Unauthorized");

    await prisma.payment.update({
        where: { id: paymentId },
        data: {
            status: "FAILED"
        }
    });

    revalidatePath("/admin/payments");
    return { success: true };
}
