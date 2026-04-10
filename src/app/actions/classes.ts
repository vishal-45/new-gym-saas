"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function createGymClass(formData: FormData) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const capacity = parseInt(formData.get("capacity") as string) || 20;

    const staff = await prisma.staff.findUnique({
        where: { id: userId }
    });

    if (!staff) return { success: false, error: "Staff record not found" };

    try {
        await prisma.gymClass.create({
            data: {
                name,
                description,
                capacity,
                gymId: staff.gymId
            }
        });

        revalidatePath("/admin/classes");
        return { success: true, message: "Class created successfully!" };
    } catch (error: any) {
        console.error("Error creating class:", error);
        return { success: false, error: "Failed to create class" };
    }
}

export async function getGymClasses() {
    const { userId } = await auth();
    if (!userId) return [];

    const staff = await prisma.staff.findUnique({
        where: { id: userId }
    });

    if (!staff) return [];

    return await prisma.gymClass.findMany({
        where: { gymId: staff.gymId },
        include: {
            schedules: {
                include: {
                    trainer: true,
                    _count: {
                        select: { bookings: true }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
}

export async function createClassSchedule(formData: FormData) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    const classId = formData.get("classId") as string;
    const trainerId = formData.get("trainerId") as string;
    const startTime = formData.get("startTime") as string; // ISO string
    const endTime = formData.get("endTime") as string; // ISO string
    const dayOfWeek = parseInt(formData.get("dayOfWeek") as string);

    const staff = await prisma.staff.findUnique({
        where: { id: userId }
    });

    if (!staff) return { success: false, error: "Staff record not found" };

    try {
        await prisma.classSchedule.create({
            data: {
                classId,
                trainerId: trainerId || null,
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                dayOfWeek,
                gymId: staff.gymId
            }
        });

        revalidatePath("/admin/classes");
        return { success: true, message: "Schedule created successfully!" };
    } catch (error: any) {
        console.error("Error creating schedule:", error);
        return { success: false, error: "Failed to create schedule" };
    }
}

export async function bookClass(scheduleId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    // Find member by clerkId
    const member = await prisma.member.findFirst({
        where: { clerkId: userId }
    });

    if (!member) return { success: false, error: "Member record not found" };

    try {
        // Check capacity
        const schedule = await prisma.classSchedule.findUnique({
            where: { id: scheduleId },
            include: {
                gymClass: true,
                _count: {
                    select: { bookings: true }
                }
            }
        });

        if (!schedule) return { success: false, error: "Schedule not found" };

        if (schedule._count.bookings >= schedule.gymClass.capacity) {
            return { success: false, error: "Class is full" };
        }

        await prisma.booking.create({
            data: {
                scheduleId,
                memberId: member.id,
                status: "BOOKED"
            }
        });

        revalidatePath("/member/classes");
        return { success: true, message: "Class booked successfully!" };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { success: false, error: "You have already booked this class" };
        }
        console.error("Error booking class:", error);
        return { success: false, error: "Failed to book class" };
    }
}

export async function cancelBooking(bookingId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.booking.delete({
            where: { id: bookingId }
        });

        revalidatePath("/member/classes");
        return { success: true, message: "Booking cancelled successfully" };
    } catch (error: any) {
        console.error("Error cancelling booking:", error);
        return { success: false, error: "Failed to cancel booking" };
    }
}

export async function getMemberBookings() {
    const { userId } = await auth();
    if (!userId) return [];

    const member = await prisma.member.findFirst({
        where: { clerkId: userId }
    });

    if (!member) return [];

    return await prisma.booking.findMany({
        where: { memberId: member.id },
        include: {
            schedule: {
                include: {
                    gymClass: true,
                    trainer: true
                }
            }
        },
        orderBy: { schedule: { startTime: 'asc' } }
    });
}

export async function getTrainers() {
    const { userId } = await auth();
    if (!userId) return [];

    const staffProfile = await prisma.staff.findUnique({
        where: { id: userId }
    });

    if (!staffProfile) return [];

    return await prisma.staff.findMany({
        where: { gymId: staffProfile.gymId, role: "TRAINER" }
    });
}

export async function getSchedulesForMember() {
    const { userId } = await auth();
    if (!userId) return [];

    const member = await prisma.member.findFirst({
        where: { clerkId: userId }
    });

    if (!member) return [];

    return await prisma.classSchedule.findMany({
        where: { gymId: member.gymId },
        include: {
            gymClass: true,
            trainer: true,
            bookings: {
                where: { memberId: member.id }
            },
            _count: {
                select: { bookings: true }
            }
        },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
    });
}

// ─── TRAINER ACTIONS ─────────────────────────────────────────────────────────

export async function getTrainerClasses() {
    const { userId } = await auth();
    if (!userId) return [];

    return await prisma.classSchedule.findMany({
        where: { trainerId: userId },
        include: {
            gymClass: true,
            bookings: {
                include: {
                    member: {
                        select: { id: true, name: true, email: true, phone: true }
                    }
                },
                orderBy: { createdAt: 'asc' }
            },
            _count: {
                select: { bookings: true }
            }
        },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
    });
}

export async function markAttendance(bookingId: string, status: "ATTENDED" | "NO_SHOW" | "BOOKED") {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.booking.update({
            where: { id: bookingId },
            data: { status, attendanceMarked: status !== "BOOKED" }
        });

        revalidatePath("/trainer/classes");
        return { success: true };
    } catch (error: any) {
        console.error("Error marking attendance:", error);
        return { success: false, error: "Failed to update attendance" };
    }
}

export async function deleteGymClass(classId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.gymClass.delete({ where: { id: classId } });
        revalidatePath("/admin/classes");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: "Failed to delete class" };
    }
}

export async function deleteClassSchedule(scheduleId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, error: "Unauthorized" };

    try {
        await prisma.classSchedule.delete({ where: { id: scheduleId } });
        revalidatePath("/admin/classes");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: "Failed to delete schedule slot" };
    }
}
