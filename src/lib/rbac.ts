import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { Role, PERMISSIONS } from "./rbac-rules";

export { type Role, PERMISSIONS };

export async function safeAuth() {
    try {
        return await auth();
    } catch (e) {
        return { userId: null, orgId: null };
    }
}

export async function isSuperAdmin() {
    const { userId } = await safeAuth();
    if (!userId) return false;

    // You can manage Super Admins via an environment variable (comma-separated IDs)
    const superAdminIds = (process.env.SUPER_ADMIN_IDS || "").split(",").map(id => id.trim());
    return superAdminIds.includes(userId);
}

export async function getUserRole() {
    try {
        const { userId, orgId } = await safeAuth();
        if (!userId || !orgId) return null;

        const staff = await prisma.staff.findUnique({
            where: { id: userId },
            select: { role: true, gymId: true },
        });

        if (!staff || staff.gymId !== orgId) return null;

        return staff.role as Role;
    } catch (e) {
        return null;
    }
}

export async function hasPermission(permission: keyof typeof PERMISSIONS) {
    const role = await getUserRole();
    if (!role) return false;

    return PERMISSIONS[permission].includes(role);
}

export async function protectAction(permission: keyof typeof PERMISSIONS) {
    // Super Admins have all permissions
    if (await isSuperAdmin()) return;

    const allowed = await hasPermission(permission);
    if (!allowed) {
        throw new Error("Unauthorized: You do not have permission to perform this action.");
    }
}

export async function protectSuperAdmin() {
    if (!(await isSuperAdmin())) {
        throw new Error("Forbidden: Super Admin access required.");
    }
}
