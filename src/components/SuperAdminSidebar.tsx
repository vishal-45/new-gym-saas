"use client";

import { useState, useEffect } from "react";
import { getGlobalSettings } from "@/app/actions/global-settings";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
    Dumbbell,
    LayoutDashboard,
    Building2,
    Activity,
    Settings,
    ShieldCheck,
    CreditCard,
    MessageSquare,
    BarChart3
} from "lucide-react";

import { useNavigation } from "./NavigationContext";

export default function SuperAdminSidebar() {
    const pathname = usePathname();
    const [platformName, setPlatformName] = useState("GymFlow Pro");
    const { isOpen } = useNavigation();

    useEffect(() => {
        async function fetchSettings() {
            try {
                const settings = await getGlobalSettings();
                if (settings?.platformName) {
                    setPlatformName(settings.platformName);
                }
            } catch (error) {
                console.error("Failed to fetch sidebar branding:", error);
            }
        }
        fetchSettings();
    }, []);

    const isActive = (path: string) => {
        return pathname === path ? "active" : "";
    };

    return (
        <aside className={`sidebar ${isOpen ? "mobile-open" : ""}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <ShieldCheck className="logo-icon" size={28} style={{ color: "var(--primary)" }} />
                    <span className="logo-text">{platformName.split(' ')[0]} <span className="pro-badge">ADMIN</span></span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <span className="nav-section-title">Overview</span>
                    <Link href="/super-admin" className={`nav-item ${isActive("/super-admin")}`}>
                        <LayoutDashboard size={20} />
                        <span>Global Dashboard</span>
                    </Link>
                    <Link href="/super-admin/analytics" className={`nav-item ${isActive("/super-admin/analytics")}`}>
                        <BarChart3 size={20} />
                        <span>Platform Analytics</span>
                    </Link>
                </div>

                <div className="nav-section">
                    <span className="nav-section-title">Tenants</span>
                    <Link href="/super-admin/gyms" className={`nav-item ${pathname.includes("/super-admin/gyms") ? "active" : ""}`}>
                        <Building2 size={20} />
                        <span>Registered Gyms</span>
                    </Link>
                    <Link href="/super-admin/subscriptions" className={`nav-item ${isActive("/super-admin/subscriptions")}`}>
                        <CreditCard size={20} />
                        <span>Subscriptions</span>
                    </Link>
                </div>

                <div className="nav-section">
                    <span className="nav-section-title">System</span>
                    <Link href="/super-admin/activity" className={`nav-item ${isActive("/super-admin/activity")}`}>
                        <Activity size={20} />
                        <span>Audit Logs</span>
                    </Link>
                    <Link href="/super-admin/support" className={`nav-item ${isActive("/super-admin/support")}`}>
                        <MessageSquare size={20} />
                        <span>Support Tickets</span>
                    </Link>
                    <Link href="/super-admin/settings" className={`nav-item ${isActive("/super-admin/settings")}`}>
                        <Settings size={20} />
                        <span>Global Settings</span>
                    </Link>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="footer-plan">
                    <div className="plan-icon" style={{ background: "var(--grad-primary)" }}>
                        <ShieldCheck size={16} color="white" />
                    </div>
                    <div className="plan-details">
                        <span className="plan-name">Super User</span>
                        <span className="plan-status">Root Access</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
