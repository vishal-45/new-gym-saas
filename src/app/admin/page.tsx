import { getGymProfile } from "@/app/actions/gym";
import { getMembers } from "@/app/actions/members";
import { getPayments } from "@/app/actions/payments";
import { getAttendance } from "@/app/actions/attendance";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import {
    Users,
    TrendingUp,
    Calendar,
    CreditCard,
    Plus,
    Clock,
    UserPlus
} from "lucide-react";

import { getPublicSettings } from "@/app/actions/global-settings";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
    let gym: any = null;
    let members: any[] = [];
    let payments: any[] = [];
    let todayAttendance: any[] = [];
    let platformName = "GymFlow Pro";

    try {
        const [gymProfile, membersData, paymentsData, attendanceData, settings] = await Promise.all([
            getGymProfile(),
            getMembers(),
            getPayments(),
            getAttendance(),
            getPublicSettings()
        ]);
        gym = gymProfile;
        members = membersData;
        payments = paymentsData;
        todayAttendance = attendanceData;
        if (settings?.platformName) platformName = settings.platformName;
    } catch (error) {
        console.warn("Failed to fetch dashboard data:", error);
    }

    if (!gym) {
        return (
            <div className="onboarding-card card">
                <h1>Welcome to {platformName}</h1>
                <p>It looks like you haven't set up your gym profile yet.</p>
                <Link href="/admin/settings" className="btn-premium" style={{ marginTop: "1rem" }}>
                    Finish Setup
                </Link>
            </div>
        );
    }

    const totalRevenue = payments.reduce((acc, p) => acc + p.amount, 0);
    const activeMembers = members.filter(m => m.status === 'ACTIVE').length;

    const stats = [
        { label: "Total Members", value: members.length.toString(), icon: Users, color: "#2563eb" },
        { label: "Monthly Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: "#10b981" },
        { label: "Today's Attendance", value: todayAttendance.length.toString(), icon: Calendar, color: "#f59e0b" },
        { label: "Active Members", value: activeMembers.toString(), icon: Clock, color: "#7c3aed" },
    ];

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <h1>Welcome back, {gym.name}</h1>
                <p>Here's what's happening in your gym today.</p>
            </div>

            <div className="stats-grid">
                {stats.map((stat) => (
                    <div key={stat.label} className="stat-card card">
                        <div className="stat-header">
                            <div className="stat-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={24} />
                            </div>
                            <span className="stat-value">{stat.value}</span>
                        </div>
                        <span className="stat-label">{stat.label}</span>
                    </div>
                ))}
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3>Recent Attendance</h3>
                    <div className="activity-list" style={{ marginTop: '1rem' }}>
                        {todayAttendance.length === 0 ? (
                            <p className="placeholder-text">No attendance recorded yet today.</p>
                        ) : (
                            todayAttendance.slice(0, 5).map((record: any) => (
                                <div key={record.id} className="activity-item" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                                    <div className="avatar-placeholder" style={{ width: '32px', height: '32px', fontSize: '0.875rem' }}>
                                        {record.member.name.charAt(0)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>{record.member.name}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Checked in at {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                </div>
                            ))
                        )}
                        <Link href="/admin/attendance" style={{ display: 'block', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--primary)', fontWeight: '500', textAlign: 'center' }}>
                            View All Attendance
                        </Link>
                    </div>
                </div>
                <div className="card">
                    <h3>Quick Actions</h3>
                    <div className="actions-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                        <Link href="/admin/members/new" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                            <UserPlus size={18} />
                            Add New Member
                        </Link>
                        <Link href="/admin/attendance" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                            <Calendar size={18} />
                            Check-in Member
                        </Link>
                        <Link href="/admin/members" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                            <CreditCard size={18} />
                            Record Payment
                        </Link>
                        <Link href="/admin/settings" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                            <Plus size={18} />
                            Update Gym Profile
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
