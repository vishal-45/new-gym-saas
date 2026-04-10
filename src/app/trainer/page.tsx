import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Users, Calendar, Dumbbell, TrendingUp } from "lucide-react";

export default async function TrainerDashboard() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // Find the trainer (staff member)
    const trainer = await prisma.staff.findFirst({
        where: {
            OR: [
                { id: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        },
        include: {
            gym: true,
            schedules: {
                include: {
                    gymClass: true
                },
                orderBy: {
                    startTime: 'asc'
                },
                take: 5
            }
        }
    });

    if (!trainer) {
        return (
            <div className="dashboard-content">
                <div className="page-header">
                    <h1>Trainer Dashboard</h1>
                    <p>Welcome to your trainer portal</p>
                </div>
                <div className="card">
                    <p className="placeholder-text">Trainer account not found.</p>
                </div>
            </div>
        );
    }

    // Get stats
    const totalMembers = await prisma.member.count({
        where: { gymId: trainer.gymId }
    });

    const todayAttendance = await prisma.attendance.count({
        where: {
            gymId: trainer.gymId,
            date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
        }
    });

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div>
                    <h1>Welcome back, {trainer.name}! 💪</h1>
                    <p>{trainer.gym.name} • {trainer.role}</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                {/* Total Members */}
                <div className="card stat-card">
                    <div className="stat-header">
                        <h3>Total Members</h3>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
                            <Users size={24} color="white" />
                        </div>
                    </div>
                    <div className="value">{totalMembers}</div>
                    <p className="subtext">Active gym members</p>
                </div>

                {/* Today's Attendance */}
                <div className="card stat-card">
                    <div className="stat-header">
                        <h3>Today's Check-ins</h3>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                            <TrendingUp size={24} color="white" />
                        </div>
                    </div>
                    <div className="value">{todayAttendance}</div>
                    <p className="subtext">Members checked in today</p>
                </div>

                {/* My Classes */}
                <div className="card stat-card">
                    <div className="stat-header">
                        <h3>My Classes</h3>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                            <Calendar size={24} color="white" />
                        </div>
                    </div>
                    <div className="value">{trainer.schedules.length}</div>
                    <p className="subtext">Scheduled classes</p>
                </div>
            </div>

            {/* Upcoming Classes */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Upcoming Classes</h2>
                </div>

                {trainer.schedules.length === 0 ? (
                    <p className="placeholder-text">No classes scheduled yet.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {trainer.schedules.map((schedule) => (
                            <div key={schedule.id} style={{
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
                                        <Calendar size={20} />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '600' }}>
                                            {schedule.gymClass.name}
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                                            {new Date(schedule.startTime).toLocaleString('en-US', {
                                                weekday: 'short',
                                                month: 'short',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </div>
                                    </div>
                                </div>
                                <div style={{
                                    padding: '0.5rem 1rem',
                                    background: 'white',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.875rem',
                                    fontWeight: '600'
                                }}>
                                    {schedule.gymClass.capacity} spots
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
