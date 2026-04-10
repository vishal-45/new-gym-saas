"use client";

import Link from "next/link";
import {
    LayoutDashboard,
    Users,
    CreditCard,
    Calendar,
    Settings,
    Dumbbell,
    UsersRound,
    FileText,
    ShieldCheck,
    Utensils,
    MessageSquare
} from "lucide-react";
import { Role, PERMISSIONS } from "@/lib/rbac-rules";
import { useNavigation } from "./NavigationContext";

export default function Sidebar({ role, isSuperAdmin, platformName = "GymFlow Pro" }: {
    role: Role | null,
    isSuperAdmin?: boolean,
    platformName?: string
}) {
    const { isOpen } = useNavigation();

    const menuItems = [
        { icon: LayoutDashboard, label: "Dashboard", href: "/admin", permission: null },
        ...(isSuperAdmin ? [{ icon: ShieldCheck, label: "Super Admin", href: "/super-admin", permission: null }] : []),
        { icon: Users, label: "Members", href: "/admin/members", permission: "MANAGE_MEMBERS" },
        { icon: Calendar, label: "Attendance", href: "/admin/attendance", permission: "RECORD_ATTENDANCE" },
        { icon: CreditCard, label: "Payments", href: "/admin/payments", permission: "MANAGE_PAYMENTS" },
        { icon: FileText, label: "Membership Plans", href: "/admin/plans", permission: "MANAGE_PLANS" },
        { icon: Dumbbell, label: "Classes", href: "/admin/classes", permission: "MANAGE_PLANS" },
        { icon: Dumbbell, label: "Workout Plans", href: "/admin/workouts", permission: "MANAGE_PLANS" },
        { icon: Utensils, label: "Diet Plans", href: "/admin/diet", permission: "MANAGE_PLANS" },
        { icon: UsersRound, label: "Trainers", href: "/admin/trainers", permission: "MANAGE_STAFF" },
        { icon: Settings, label: "Settings", href: "/admin/settings", permission: "MANAGE_GYM" },
        { icon: MessageSquare, label: "Help & Support", href: "/admin/support", permission: null },
    ];

    const filteredItems = menuItems.filter(item => {
        if (!item.permission) return true;
        if (!role) return false;
        return (PERMISSIONS as any)[item.permission].includes(role);
    });

    return (
        <aside className={`sidebar ${isOpen ? "mobile-open" : ""}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <Dumbbell className="logo-icon" size={28} />
                    <span className="logo-text">{platformName.split(' ')[0]} <span className="pro-badge">ADMIN</span></span>
                </div>
            </div>
            <nav className="sidebar-nav">
                {filteredItems.map((item) => (
                    <Link key={item.label} href={item.href} className="nav-item">
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
