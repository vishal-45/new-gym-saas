"use client";

import { useState, useEffect } from "react";
import { getPublicSettings } from "@/app/actions/global-settings";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Dumbbell, LayoutDashboard, Users, Calendar, ClipboardList, Utensils, ClipboardCheck } from "lucide-react";


import { useNavigation } from "./NavigationContext";

export default function TrainerSidebar({ platformName = "GymFlow Pro" }: { platformName?: string }) {
    const pathname = usePathname();
    const { isOpen } = useNavigation();

    const isActive = (path: string) => {
        return pathname === path ? "active" : "";
    };

    return (
        <aside className={`sidebar ${isOpen ? "mobile-open" : ""}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <Dumbbell className="logo-icon" size={28} />
                    <span className="logo-text">{platformName.split(' ')[0]} <span className="pro-badge">TRAINER</span></span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <span className="nav-section-title">Overview</span>
                    <Link href="/trainer" className={`nav-item ${isActive("/trainer")}`}>
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </Link>
                </div>

                <div className="nav-section">
                    <span className="nav-section-title">My Work</span>
                    <Link href="/trainer/clients" className={`nav-item ${isActive("/trainer/clients")}`}>
                        <Users size={20} />
                        <span>My Clients</span>
                    </Link>
                    <Link href="/trainer/schedule" className={`nav-item ${isActive("/trainer/schedule")}`}>
                        <Calendar size={20} />
                        <span>My Schedule</span>
                    </Link>
                    <Link href="/trainer/workouts" className={`nav-item ${isActive("/trainer/workouts")}`}>
                        <Dumbbell size={20} />
                        <span>Workout Plans</span>
                    </Link>
                    <Link href="/trainer/diet" className={`nav-item ${isActive("/trainer/diet")}`}>
                        <Utensils size={20} />
                        <span>Diet Plans</span>
                    </Link>
                    <Link href="/trainer/classes" className={`nav-item ${pathname.startsWith("/trainer/classes") ? "active" : ""}`}>
                        <ClipboardCheck size={20} />
                        <span>My Classes</span>
                    </Link>
                </div>

                <div className="nav-section">
                    <span className="nav-section-title">Reports</span>
                    <Link href="/trainer/attendance" className={`nav-item ${isActive("/trainer/attendance")}`}>
                        <ClipboardList size={20} />
                        <span>Attendance</span>
                    </Link>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="footer-plan">
                    <div className="plan-icon">
                        <Dumbbell size={16} />
                    </div>
                    <div className="plan-details">
                        <span className="plan-name">Trainer Portal</span>
                        <span className="plan-status">Active</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
