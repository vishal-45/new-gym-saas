"use server";

import prisma from "@/lib/prisma";
import { protectAction, safeAuth } from "@/lib/rbac";
import { revalidatePath } from "next/cache";

export async function createMember(formData: {
    name: string;
    email?: string;
    phone?: string;
    status?: string;
}) {
    await protectAction("MANAGE_MEMBERS");
    const { orgId } = await safeAuth();

    if (!orgId) throw new Error("No organization selected");

    const member = await prisma.member.create({
        data: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            status: formData.status || "ACTIVE",
            gymId: orgId,
        },
    });

    revalidatePath("/admin/members");
    return member;
}

export async function getMembers() {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return [];

        return await prisma.member.findMany({
            where: { gymId: orgId },
            orderBy: { createdAt: "desc" },
        });
    } catch (e) {
        return [];
    }
}

export async function updateMemberStatus(memberId: string, status: string) {
    await protectAction("MANAGE_MEMBERS");
    const { orgId } = await safeAuth();

    if (!orgId) throw new Error("No organization selected");

    const updatedMember = await prisma.member.update({
        where: {
            id: memberId,
            gymId: orgId // Ensure tenant isolation
        },
        data: { status },
    });

    revalidatePath("/admin/members");
    return updatedMember;
}

export async function getMember(id: string) {
    try {
        const { orgId } = await safeAuth();
        if (!orgId) return null;

        return await prisma.member.findUnique({
            where: { id, gymId: orgId },
        });
    } catch (e) {
        return null;
    }
}

export async function updateMember(id: string, formData: {
    name: string;
    email?: string;
    phone?: string;
    status?: string;
}) {
    await protectAction("MANAGE_MEMBERS");
    const { orgId } = await safeAuth();

    if (!orgId) throw new Error("No organization selected");

    const updatedMember = await prisma.member.update({
        where: { id, gymId: orgId },
        data: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            status: formData.status,
        },
    });

    revalidatePath("/admin/members");
    revalidatePath(`/admin/members/${id}`);
    return updatedMember;
}
