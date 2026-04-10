"use server";

import prisma from "@/lib/prisma";
import { protectSuperAdmin } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

/**
 * Fetches all registered gyms (tenants) in the system.
 */
export async function getAllGyms() {
    await protectSuperAdmin();

    return await prisma.gym.findMany({
        include: {
            _count: {
                select: {
                    members: true,
                    staff: true
                }
            }
        },
        orderBy: { createdAt: "desc" }
    });
}

/**
 * Fetches global stats for the Super Admin dashboard.
 */
export async function getGlobalStats() {
    await protectSuperAdmin();

    const [gymCount, memberCount, paymentTotal, openTickets] = await Promise.all([
        prisma.gym.count(),
        prisma.member.count(),
        prisma.payment.aggregate({
            _sum: { amount: true }
        }),
        prisma.supportTicket.count({
            where: { status: 'OPEN' }
        })
    ]);

    return {
        totalGyms: gymCount,
        totalMembers: memberCount,
        totalRevenue: paymentTotal._sum.amount || 0,
        openTickets
    };
}

/**
 * Fetches detailed statistics for a specific gym.
 */
export async function getGymDetails(gymId: string) {
    await protectSuperAdmin();

    const gym = await prisma.gym.findUnique({
        where: { id: gymId },
        include: {
            staff: {
                where: { role: "OWNER" },
                select: { id: true, name: true, email: true, phone: true }
            },
            _count: {
                select: {
                    members: true,
                    staff: true
                }
            }
        }
    });

    if (!gym) return null;

    const [revenue, recentPayments] = await Promise.all([
        prisma.payment.aggregate({
            where: { gymId },
            _sum: { amount: true }
        }),
        prisma.payment.findMany({
            where: { gymId },
            take: 5,
            orderBy: { createdAt: "desc" },
            include: { member: { select: { name: true } } }
        })
    ]);

    return {
        ...gym,
        totalRevenue: revenue._sum.amount || 0,
        recentPayments
    };
}

/**
 * Deletes a gym and all its associated data.
 * WARN: This is a destructive action.
 */
export async function deleteGym(gymId: string) {
    await protectSuperAdmin();

    // Cascading delete needs to be handled carefully or rely on database cascades.
    // For safety, we'll manually delete related records in order if foreign keys restrict it,
    // though Prisma usually handles relations if configured or we can use deleteMany.

    // In a real production app, we might soft-delete or archive. 
    // Here we'll hard delete for admin power.

    await prisma.$transaction([
        prisma.payment.deleteMany({ where: { gymId } }),
        prisma.attendance.deleteMany({ where: { gymId } }),
        prisma.subscription.deleteMany({ where: { gymId } }),
        prisma.membershipPlan.deleteMany({ where: { gymId } }),
        prisma.member.deleteMany({ where: { gymId } }),
        prisma.classSchedule.deleteMany({ where: { gymId } }),
        prisma.gymClass.deleteMany({ where: { gymId } }),
        prisma.staff.deleteMany({ where: { gymId } }),
        prisma.gym.delete({ where: { id: gymId } })
    ]);

    revalidatePath("/super-admin");
}

/**
 * Updates the contact email for a specific gym.
 */
export async function updateGymEmail(gymId: string, newEmail: string) {
    await protectSuperAdmin();

    const updatedGym = await prisma.gym.update({
        where: { id: gymId },
        data: { email: newEmail }
    });

    revalidatePath(`/super-admin/gyms/${gymId}`);
    return updatedGym;
}

/**
 * Fetches recent global activity across the entire platform.
 */
export async function getGlobalActivity(limit = 10) {
    await protectSuperAdmin();

    return await prisma.globalActivity.findMany({
        take: limit,
        orderBy: { createdAt: "desc" }
    });
}

/**
 * Updates a gym's subscription plan and status.
 */
export async function updateGymSubscription(gymId: string, plan: string, status: string) {
    await protectSuperAdmin();

    const updatedGym = await prisma.gym.update({
        where: { id: gymId },
        data: {
            subscriptionPlan: plan,
            subscriptionStatus: status
        }
    });

    // Log the change
    await logGlobalActivity({
        type: "SUBSCRIPTION_UPDATED",
        message: `Gym "${updatedGym.name}" plan updated to ${plan} (${status})`,
        gymId: gymId,
        gymName: updatedGym.name
    });

    revalidatePath(`/super-admin/gyms/${gymId}`);
    revalidatePath("/super-admin");
    return updatedGym;
}

/**
 * Internal helper to log important platform events.
 */
export async function logGlobalActivity(data: {
    type: string;
    message: string;
    gymId?: string;
    gymName?: string;
    metadata?: any;
}) {
    return await prisma.globalActivity.create({
        data: {
            type: data.type,
            message: data.message,
            gymId: data.gymId,
            gymName: data.gymName,
            metadata: data.metadata || {}
        }
    });
}

/**
 * Fetches advanced analytics for the global platform.
 */
export async function getPlatformAnalytics() {
    await protectSuperAdmin();

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // 1. Gym Registration Trend
    const gymRegistrations = await prisma.gym.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true }
    });

    // 2. Revenue Trend
    const revenueTrend = await prisma.payment.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { amount: true, createdAt: true }
    });

    // 3. Plan Distribution
    const planDistribution = await prisma.gym.groupBy({
        by: ['subscriptionPlan'],
        _count: { _all: true }
    });

    // Process Trends (Monthly aggregation)
    const monthlyStats: Record<string, { gyms: number, revenue: number }> = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
        monthlyStats[key] = { gyms: 0, revenue: 0 };
    }

    gymRegistrations.forEach(gym => {
        const key = `${monthNames[gym.createdAt.getMonth()]} ${gym.createdAt.getFullYear()}`;
        if (monthlyStats[key]) monthlyStats[key].gyms++;
    });

    revenueTrend.forEach(payment => {
        const key = `${monthNames[payment.createdAt.getMonth()]} ${payment.createdAt.getFullYear()}`;
        if (monthlyStats[key]) monthlyStats[key].revenue += payment.amount;
    });

    return {
        trends: Object.entries(monthlyStats).map(([month, data]) => ({ month, ...data })),
        planDistribution: planDistribution.map(d => ({
            plan: d.subscriptionPlan,
            count: d._count._all
        }))
    };
}
