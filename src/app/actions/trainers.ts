"use server";

import prisma from "@/lib/prisma";
import { safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function createTrainer(formData: {
    name: string;
    email: string;
    phone?: string;
    specialization?: string;
}) {
    const { orgId } = await safeAuth();
    if (!orgId) throw new Error("No organization selected");

    const trainer = await prisma.staff.create({
        data: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: "TRAINER",
            gymId: orgId,
        },
    });

    revalidatePath("/admin/trainers");
    return trainer;
}

export async function getTrainers() {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        return await prisma.staff.findMany({
            where: {
                gymId: orgId,
                role: "TRAINER"
            },
            orderBy: { createdAt: "desc" },
        });
    } catch (e) {
        return [];
    }
}

export async function deleteTrainer(trainerId: string) {
    const { orgId } = await safeAuth();
    if (!orgId) throw new Error("No organization selected");

    await prisma.staff.delete({
        where: {
            id: trainerId,
            gymId: orgId
        },
    });

    revalidatePath("/admin/trainers");
}
