"use server";

import prisma from "@/lib/prisma";
import { protectAction, safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function createPlan(formData: {
    name: string;
    description?: string;
    price: number;
    duration: number;
}) {
    await protectAction("MANAGE_PLANS");
    const { orgId } = await safeAuth();

    if (!orgId) throw new Error("No organization selected");

    const plan = await prisma.membershipPlan.create({
        data: {
            name: formData.name,
            description: formData.description,
            price: formData.price,
            duration: formData.duration,
            gymId: orgId,
        },
    });

    revalidatePath("/admin/classes"); // Shared for now or add plans path
    revalidatePath("/admin/settings");
    return plan;
}

export async function getPlans() {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        return await prisma.membershipPlan.findMany({
            where: { gymId: orgId },
            orderBy: { createdAt: "desc" },
        });
    } catch (e) {
        return [];
    }
}

export async function deletePlan(planId: string) {
    await protectAction("MANAGE_PLANS");
    const { orgId } = await safeAuth();

    if (!orgId) throw new Error("No organization selected");

    await prisma.membershipPlan.delete({
        where: {
            id: planId,
            gymId: orgId
        },
    });

    revalidatePath("/admin/classes");
}
