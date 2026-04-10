import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar"; // We might need a Member-specific sidebar later
import { UserButton } from "@clerk/nextjs";

export default async function MemberDashboard() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // Fetch member details
    // 1. Try to find member by Clerk ID (already linked)
    let member = await prisma.member.findUnique({
        where: { clerkId: userId },
        include: {
            gym: true,
            subscriptions: {
                include: { plan: true },
                where: { status: "ACTIVE" }
            }
        }
    });

    // 2. If not found, try to find by Email (unlinked) and link them
    if (!member && user.emailAddresses[0]?.emailAddress) {
        const potentialMember = await prisma.member.findFirst({
            where: { email: user.emailAddresses[0].emailAddress },
            include: {
                gym: true,
                subscriptions: {
                    include: { plan: true },
                    where: { status: "ACTIVE" }
                }
            }
        });

        if (potentialMember) {
            // Link them now!
            await prisma.member.update({
                where: { id: potentialMember.id }, // Use internal ID
                data: { clerkId: userId }
            });
            member = potentialMember; // Use this member object
        }
    }

    if (!member) {
        // If not found as a member, maybe they need to be onboarded properly?
        // But we handle this redirect in /onboarding
        // For now, just show a basic message or redirect home
        return (
            <div style={{ padding: "2rem", textAlign: "center" }}>
                <h1>Member Account Not Found</h1>
                <p>Please contact your gym administrator.</p>
            </div>
        );
    }

    // Fetch attendance records
    const attendanceRecords = await prisma.attendance.findMany({
        where: { memberId: member.id },
        orderBy: { date: 'desc' },
        take: 5
    });

    // Calculate attendance stats
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyAttendance = await prisma.attendance.count({
        where: {
            memberId: member.id,
            date: { gte: startOfMonth }
        }
    });

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div>
                    <h1>Welcome back, {member.name}! 💪</h1>
                    <p>{member.gym.name}</p>
                </div>
            </div>

            <div className="stats-grid">
                {/* Membership Status Card */}
                <div className="card stat-card">
                    <div className="stat-header">
                        <h3>Membership Status</h3>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                        </div>
                    </div>
                    <div className="value" style={{ color: member.status === "ACTIVE" ? "var(--success)" : "var(--destructive)" }}>
                        {member.status}
                    </div>
                </div>

                {/* Current Plan Card */}
                <div className="card stat-card">
                    <div className="stat-header">
                        <h3>Current Plan</h3>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                        </div>
                    </div>
                    {member.subscriptions.length > 0 ? (
                        <div>
                            <div className="value">{member.subscriptions[0].plan.name}</div>
                            <p className="subtext">
                                Expires: {member.subscriptions[0].endDate.toLocaleDateString()}
                            </p>
                        </div>
                    ) : (
                        <p className="subtext">No active plan</p>
                    )}
                </div>

                {/* Monthly Attendance Card */}
                <div className="card stat-card">
                    <div className="stat-header">
                        <h3>This Month</h3>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                            </svg>
                        </div>
                    </div>
                    <div className="value">{monthlyAttendance} days</div>
                    <p className="subtext">Attendance this month</p>
                </div>
            </div>

            {/* Recent Attendance Section */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Recent Check-ins</h2>
                </div>

                {attendanceRecords.length === 0 ? (
                    <p className="placeholder-text">No attendance records yet. Check in at the gym to track your visits!</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {attendanceRecords.map((record) => (
                            <div key={record.id} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '1rem',
                                background: '#f8fafc',
                                borderRadius: '0.5rem',
                                border: '1px solid var(--border)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        background: 'var(--grad-primary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: '600'
                                    }}>
                                        ✓
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '600' }}>
                                            {new Date(record.date).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                                            Status: {record.status}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
