import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Calendar, Clock } from "lucide-react";

export default async function TrainerSchedulePage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // Find the trainer
    const trainer = await prisma.staff.findFirst({
        where: {
            OR: [
                { id: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        },
        include: {
            schedules: {
                include: {
                    gymClass: true
                },
                orderBy: {
                    startTime: 'asc'
                }
            }
        }
    });

    if (!trainer) {
        return (
            <div className="dashboard-content">
                <div className="page-header">
                    <h1>My Schedule</h1>
                    <p>View your class schedule</p>
                </div>
                <div className="card">
                    <p className="placeholder-text">Trainer account not found.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <h1>My Schedule</h1>
                <p>Your upcoming classes and sessions</p>
            </div>

            {trainer.schedules.length === 0 ? (
                <div className="card">
                    <p className="placeholder-text">No classes scheduled yet. Contact your gym manager to get assigned to classes.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {trainer.schedules.map((schedule) => (
                        <div key={schedule.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {/* Class Header */}
                            <div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                                    {schedule.gymClass.name}
                                </h3>
                                {schedule.gymClass.description && (
                                    <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                                        {schedule.gymClass.description}
                                    </p>
                                )}
                            </div>

                            {/* Schedule Details */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Calendar size={18} style={{ color: 'var(--primary)' }} />
                                    <span style={{ fontSize: '0.875rem' }}>
                                        {new Date(schedule.startTime).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Clock size={18} style={{ color: 'var(--primary)' }} />
                                    <span style={{ fontSize: '0.875rem' }}>
                                        {new Date(schedule.startTime).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })} - {new Date(schedule.endTime).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </span>
                                </div>
                            </div>

                            {/* Capacity Badge */}
                            <div style={{
                                marginTop: 'auto',
                                padding: '0.75rem',
                                background: '#f8fafc',
                                borderRadius: '0.5rem',
                                textAlign: 'center',
                                fontSize: '0.875rem',
                                fontWeight: '600'
                            }}>
                                Capacity: {schedule.gymClass.capacity} members
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
