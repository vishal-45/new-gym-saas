"use server";

import prisma from "@/lib/prisma";
import { safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function createSubscription(formData: {
    memberId: string;
    planId: string;
    startDate: Date;
    customEndDate?: Date;
}) {
    const { orgId } = await safeAuth();
    if (!orgId) throw new Error("No organization selected");

    const plan = await prisma.membershipPlan.findUnique({
        where: { id: formData.planId },
    });

    if (!plan) throw new Error("Plan not found");

    const endDate = formData.customEndDate || new Date(formData.startDate);
    if (!formData.customEndDate) {
        endDate.setDate(endDate.getDate() + plan.duration);
    }

    const subscription = await prisma.subscription.create({
        data: {
            memberId: formData.memberId,
            planId: formData.planId,
            startDate: formData.startDate,
            endDate: endDate,
            gymId: orgId,
            status: "ACTIVE",
        },
    });

    // Update member status
    await prisma.member.update({
        where: { id: formData.memberId },
        data: { status: "ACTIVE" },
    });

    revalidatePath("/admin/members");
    revalidatePath(`/admin/members/${formData.memberId}`);
    return subscription;
}

export async function getMemberSubscriptions(memberId: string) {
    try {
        return await prisma.subscription.findMany({
            where: { memberId },
            include: { plan: true },
            orderBy: { createdAt: "desc" },
        });
    } catch (e) {
        return [];
    }
}
