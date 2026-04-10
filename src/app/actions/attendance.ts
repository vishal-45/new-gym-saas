"use server";

import prisma from "@/lib/prisma";
import { safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function markAttendance(formData: {
    memberId: string;
}) {
    const { orgId } = await safeAuth();
    if (!orgId) throw new Error("No organization selected");

    // Check if already checked in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await prisma.attendance.findFirst({
        where: {
            memberId: formData.memberId,
            gymId: orgId,
            date: {
                gte: today,
            },
        },
    });

    if (existing) {
        throw new Error("Member already checked in today.");
    }

    const attendance = await prisma.attendance.create({
        data: {
            memberId: formData.memberId,
            gymId: orgId,
            date: new Date(),
            status: "PRESENT",
        },
    });

    revalidatePath("/admin/attendance");
    revalidatePath(`/admin/members/${formData.memberId}`);
    return attendance;
}

export async function getAttendance(date?: Date) {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        const filterDate = date || new Date();
        filterDate.setHours(0, 0, 0, 0);

        const endOfDay = new Date(filterDate);
        endOfDay.setHours(23, 59, 59, 999);

        return await prisma.attendance.findMany({
            where: {
                gymId: orgId,
                date: {
                    gte: filterDate,
                    lte: endOfDay,
                }
            },
            include: { member: true },
            orderBy: { date: "desc" },
        });
    } catch (e) {
        return [];
    }
}
