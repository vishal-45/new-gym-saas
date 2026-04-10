"use server";

import prisma from "@/lib/prisma";
import { safeAuth } from "@/lib/rbac";

export async function getRevenueStats() {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        const payments = await prisma.payment.findMany({
            where: { gymId: orgId },
            select: {
                amount: true,
                createdAt: true,
            },
            orderBy: { createdAt: "asc" },
        });

        // Aggregate by month
        const monthlyRevenue: Record<string, number> = {};
        payments.forEach((p: any) => {
            const month = new Date(p.createdAt).toLocaleString("default", { month: "short", year: "numeric" });
            const current = monthlyRevenue[month] || 0;
            monthlyRevenue[month] = current + p.amount;
        });

        return Object.entries(monthlyRevenue).map(([month, revenue]) => ({ month, revenue }));
    } catch (e) {
        return [];
    }
}

export async function getMembershipStats() {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        const members = await prisma.member.findMany({
            where: { gymId: orgId },
            select: {
                createdAt: true,
            },
            orderBy: { createdAt: "asc" },
        });

        // Aggregate growth over months
        const monthlyGrowth: Record<string, number> = {};
        let total = 0;
        members.forEach((m: any) => {
            const month = new Date(m.createdAt).toLocaleString("default", { month: "short", year: "numeric" });
            const current = monthlyGrowth[month] || 0;
            monthlyGrowth[month] = current + 1;
        });

        const growthData: any[] = [];
        Object.entries(monthlyGrowth).forEach(([month, count]) => {
            total += count;
            growthData.push({ month, count: total });
        });

        return growthData;
    } catch (e) {
        return [];
    }
}
