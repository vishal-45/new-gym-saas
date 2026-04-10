"use client";

import { useState, useEffect } from "react";
import { getPublicSettings } from "@/app/actions/global-settings";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Dumbbell, LayoutDashboard, Calendar, History, Settings, User, Utensils } from "lucide-react";

import Image from "next/image";

import { useNavigation } from "./NavigationContext";

export default function MemberSidebar({ platformName = "GymFlow Pro" }: { platformName?: string }) {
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
                    <span className="logo-text">{platformName.split(' ')[0]} <span className="pro-badge">PORTAL</span></span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <span className="nav-section-title">My Gym</span>
                    <Link href="/member" className={`nav-item ${isActive("/member")}`}>
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </Link>
                    <Link href="/member/classes" className={`nav-item ${pathname.startsWith("/member/classes") ? "active" : ""}`}>
                        <Calendar size={20} />
                        <span>Class Schedule</span>
                    </Link>
                    <Link href="/member/workouts" className={`nav-item ${isActive("/member/workouts")}`}>
                        <Dumbbell size={20} />
                        <span>My Workouts</span>
                    </Link>
                    <Link href="/member/diet" className={`nav-item ${isActive("/member/diet")}`}>
                        <Utensils size={20} />
                        <span>My Diet</span>
                    </Link>
                </div>

                <div className="nav-section">
                    <span className="nav-section-title">Account</span>
                    <Link href="/member/payments" className={`nav-item ${isActive("/member/payments")}`}>
                        <History size={20} />
                        <span>Payment History</span>
                    </Link>
                    <Link href="/member/profile" className={`nav-item ${isActive("/member/profile")}`}>
                        <User size={20} />
                        <span>My Profile</span>
                    </Link>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="footer-plan">
                    <div className="plan-icon">
                        <Dumbbell size={16} />
                    </div>
                    <div className="plan-details">
                        <span className="plan-name">Member Portal</span>
                        <span className="plan-status">Active</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
