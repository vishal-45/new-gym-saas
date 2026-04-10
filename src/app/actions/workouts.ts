"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function createWorkout(formData: FormData) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    // Get the trainer's gymId from the database
    const staff = await prisma.staff.findUnique({
        where: { id: userId }
    });

    if (!staff) return { success: false, error: "Trainer record not found" };
    const gymId = staff.gymId;

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const difficulty = formData.get("difficulty") as string;
    const exercisesJson = formData.get("exercises") as string;

    if (!name || !exercisesJson) {
        return { success: false, error: "Missing required fields" };
    }

    try {
        const exercises = JSON.parse(exercisesJson);

        await prisma.workout.create({
            data: {
                name,
                description,
                difficulty: difficulty || "BEGINNER",
                gymId: gymId,
                createdById: userId,
                exercises: {
                    create: exercises.map((ex: any, index: number) => ({
                        name: ex.name,
                        sets: parseInt(ex.sets),
                        reps: ex.reps.toString(),
                        weight: ex.weight || null,
                        order: index
                    }))
                }
            }
        });

        revalidatePath("/trainer/workouts");
        revalidatePath("/admin/workouts");
        return { success: true, message: "Workout created successfully!" };
    } catch (error: any) {
        console.error("Error creating workout:", error);
        return { success: false, error: error.message || "Failed to create workout" };
    }
}

export async function getWorkoutLibrary() {
    const { userId } = await auth();
    if (!userId) return [];

    try {
        const staff = await prisma.staff.findUnique({
            where: { id: userId }
        });

        if (!staff) return [];

        return await prisma.workout.findMany({
            where: { gymId: staff.gymId },
            include: {
                exercises: {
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
        console.error("Error fetching workouts:", error);
        return [];
    }
}

export async function assignWorkout(memberId: string, workoutId: string, notes?: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.workoutAssignment.upsert({
            where: {
                memberId_workoutId: {
                    memberId,
                    workoutId
                }
            },
            update: {
                notes,
                assignedById: userId,
                updatedAt: new Date()
            },
            create: {
                memberId,
                workoutId,
                assignedById: userId,
                notes
            }
        });

        revalidatePath(`/trainer/clients/${memberId}`);
        revalidatePath("/trainer/workouts");
        revalidatePath("/admin/workouts");
        return { success: true, message: "Workout assigned successfully!" };
    } catch (error: any) {
        console.error("Error assigning workout:", error);
        return { success: false, error: "Failed to assign workout" };
    }
}

export async function deleteWorkout(workoutId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.workout.delete({
            where: { id: workoutId }
        });

        revalidatePath("/trainer/workouts");
        revalidatePath("/admin/workouts");
        return { success: true, message: "Workout deleted successfully!" };
    } catch (error: any) {
        console.error("Error deleting workout:", error);
        return { success: false, error: "Failed to delete workout" };
    }
}
