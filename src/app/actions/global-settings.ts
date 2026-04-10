"use server";

import prisma from "@/lib/prisma";
import { protectSuperAdmin } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

// Publicly accessible for the theme and announcement banner
export async function getPublicSettings() {
    try {
        let settings = await prisma.globalSettings.findUnique({
            where: { id: "1" }
        });

        if (!settings) {
            settings = await prisma.globalSettings.create({
                data: { id: "1" }
            });
        }

        return settings;
    } catch (e) {
        return null;
    }
}

// Protected for Super Admin settings page
export async function getGlobalSettings() {
    await protectSuperAdmin();
    return await getPublicSettings();
}

export async function updateBranding(data: {
    platformName: string;
    primaryColor: string;
    supportEmail: string;
}) {
    await protectSuperAdmin();

    const settings = await prisma.globalSettings.update({
        where: { id: "1" },
        data: {
            platformName: data.platformName,
            primaryColor: data.primaryColor,
            supportEmail: data.supportEmail
        }
    });

    revalidatePath("/super-admin/settings");
    revalidatePath("/", "layout");
    return { success: true, settings };
}

export async function updateSEO(data: {
    metaTitle: string;
    metaDescription: string;
}) {
    await protectSuperAdmin();

    const settings = await prisma.globalSettings.update({
        where: { id: "1" },
        data: {
            metaTitle: data.metaTitle,
            metaDescription: data.metaDescription
        }
    });

    revalidatePath("/super-admin/settings");
    return { success: true, settings };
}

export async function updateGovernance(data: {
    trialDays: number;
    allowPublicSignup: boolean;
}) {
    await protectSuperAdmin();

    const settings = await prisma.globalSettings.update({
        where: { id: "1" },
        data: {
            trialDays: data.trialDays,
            allowPublicSignup: data.allowPublicSignup
        }
    });

    revalidatePath("/super-admin/settings");
    return { success: true, settings };
}

export async function updateAnnouncement(data: {
    title: string | null;
    message: string | null;
    type: string;
    show: boolean;
}) {
    await protectSuperAdmin();

    const settings = await prisma.globalSettings.update({
        where: { id: "1" },
        data: {
            announcementTitle: data.title,
            announcementMessage: data.message,
            announcementType: data.type,
            showAnnouncement: data.show
        }
    });

    revalidatePath("/super-admin/settings");
    revalidatePath("/", "layout"); // Revalidate everything to show banner
    return { success: true, settings };
}

export async function toggleMaintenanceMode(enabled: boolean) {
    await protectSuperAdmin();

    const settings = await prisma.globalSettings.update({
        where: { id: "1" },
        data: { maintenanceMode: enabled }
    });

    revalidatePath("/super-admin/settings");
    return { success: true, settings };
}
