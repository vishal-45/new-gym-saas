"use server";
// Refreshing diet actions

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function createDietPlan(formData: FormData) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    const staff = await prisma.staff.findUnique({
        where: { id: userId }
    });

    if (!staff) return { success: false, error: "Trainer record not found" };

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const mealsJson = formData.get("meals") as string;

    if (!name || !mealsJson) {
        return { success: false, error: "Missing required fields" };
    }

    try {
        const meals = JSON.parse(mealsJson);

        const newPlan = await prisma.dietPlan.create({
            data: {
                name,
                description,
                gymId: staff.gymId,
                createdById: userId,
                meals: {
                    create: meals.map((meal: any, index: number) => ({
                        time: meal.time,
                        description: meal.description,
                        calories: meal.calories ? parseInt(meal.calories) : null,
                        protein: meal.protein ? parseFloat(meal.protein) : null,
                        carbs: meal.carbs ? parseFloat(meal.carbs) : null,
                        fats: meal.fats ? parseFloat(meal.fats) : null,
                        order: index
                    }))
                }
            }
        });

        revalidatePath("/trainer/diet");
        revalidatePath("/admin/diet");
        return { success: true, message: "Diet plan created successfully!" };
    } catch (error: any) {
        console.error("Error creating diet plan:", error);
        return { success: false, error: error.message || "Failed to create diet plan" };
    }
}

export async function getDietPlans() {
    const { userId } = await auth();
    if (!userId) return [];

    try {
        const staff = await prisma.staff.findUnique({
            where: { id: userId }
        });

        if (!staff) return [];

        return await prisma.dietPlan.findMany({
            where: { gymId: staff.gymId },
            include: {
                meals: {
                    orderBy: { order: 'asc' }
                },
                createdBy: true,
                _count: {
                    select: { assignments: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    } catch (error) {
        console.error("Error fetching diet plans:", error);
        return [];
    }
}

export async function assignDietPlan(memberId: string, dietPlanId: string, notes?: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.dietPlanAssignment.upsert({
            where: {
                memberId_dietPlanId: {
                    memberId,
                    dietPlanId
                }
            },
            update: {
                notes,
                assignedById: userId,
                updatedAt: new Date()
            },
            create: {
                memberId,
                dietPlanId,
                assignedById: userId,
                notes
            }
        });

        revalidatePath(`/trainer/clients/${memberId}`);
        revalidatePath("/trainer/diet");
        revalidatePath("/admin/diet");
        return { success: true, message: "Diet plan assigned successfully!" };
    } catch (error: any) {
        console.error("Error assigning diet plan:", error);
        return { success: false, error: "Failed to assign diet plan" };
    }
}

export async function deleteDietPlan(dietPlanId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.dietPlan.delete({
            where: { id: dietPlanId }
        });

        revalidatePath("/trainer/diet");
        revalidatePath("/admin/diet");
        return { success: true, message: "Diet plan deleted successfully!" };
    } catch (error: any) {
        console.error("Error deleting diet plan:", error);
        return { success: false, error: "Failed to delete diet plan" };
    }
}

export async function getMemberDietPlans() {
    const { userId } = await auth();
    if (!userId) return [];

    try {
        const member = await prisma.member.findUnique({
            where: { clerkId: userId }
        });

        if (!member) return [];

        return await prisma.dietPlanAssignment.findMany({
            where: { memberId: member.id },
            include: {
                dietPlan: {
                    include: {
                        meals: {
                            orderBy: { order: 'asc' }
                        },
                        createdBy: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    } catch (error) {
        console.error("Error fetching member diet plans:", error);
        return [];
    }
}
