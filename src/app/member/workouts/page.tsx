import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Dumbbell, Calendar, Info, ChevronRight, CheckCircle2 } from "lucide-react";
import prisma from "@/lib/prisma";

export default async function MemberWorkoutsPage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // Find the member record
    const member = await prisma.member.findFirst({
        where: {
            OR: [
                { clerkId: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        },
        include: {
            workoutAssignments: {
                include: {
                    workout: {
                        include: {
                            exercises: {
                                orderBy: { order: 'asc' }
                            },
                            createdBy: true
                        }
                    }
                },
                orderBy: { updatedAt: 'desc' },
                take: 1
            }
        }
    });

    if (!member) redirect("/onboarding");

    const currentAssignment = member.workoutAssignments[0];

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: 'var(--grad-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: 'var(--shadow)'
                    }}>
                        <Dumbbell size={24} />
                    </div>
                    <div>
                        <h1>My Workouts</h1>
                        <p>Your personalized training routines</p>
                    </div>
                </div>
            </div>

            {!currentAssignment ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <Dumbbell size={64} style={{ color: 'var(--muted-foreground)', marginBottom: '1.5rem', opacity: 0.3 }} />
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem' }}>
                        No Workout Assigned Yet
                    </h3>
                    <p style={{ color: 'var(--muted-foreground)', maxWidth: '500px', margin: '0 auto 2rem' }}>
                        Your trainer hasn't assigned a personalized workout plan to you yet.
                        Once they do, you'll see your daily routines and exercise details here.
                    </p>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'var(--secondary)', borderRadius: '0.75rem', fontSize: '0.875rem', color: 'var(--secondary-foreground)' }}>
                        <Info size={16} /> Contact your trainer for a routine
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) 1fr', gap: '2rem' }}>
                    <div className="card" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>{currentAssignment.workout.name}</h2>
                                <p style={{ color: 'var(--muted-foreground)' }}>{currentAssignment.workout.description || "Personalized routine developed for your goals."}</p>
                            </div>
                            <span className={`status-badge ${currentAssignment.workout.difficulty === 'BEGINNER' ? 'status-active' :
                                    currentAssignment.workout.difficulty === 'INTERMEDIATE' ? 'status-frozen' : 'status-expired'
                                }`}>
                                {currentAssignment.workout.difficulty}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <ListIcon /> Exercises
                            </h3>
                            {currentAssignment.workout.exercises.map((ex, index) => (
                                <div key={ex.id} style={{
                                    padding: '1.25rem',
                                    background: '#f8fafc',
                                    borderRadius: '1rem',
                                    border: '1px solid var(--border)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '50%',
                                            background: 'var(--secondary)',
                                            color: 'var(--primary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: '700',
                                            fontSize: '0.875rem'
                                        }}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{ex.name}</div>
                                            <div style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                                                {ex.sets} sets × {ex.reps} reps
                                            </div>
                                        </div>
                                    </div>
                                    {ex.weight && (
                                        <div style={{ padding: '0.375rem 0.75rem', background: 'white', borderRadius: '0.5rem', fontSize: '0.8125rem', fontWeight: 600, border: '1px solid var(--border)' }}>
                                            Target: {ex.weight}kg
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="card" style={{ padding: '1.5rem', background: 'var(--grad-primary)', color: 'white' }}>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Calendar size={20} /> Trainer Notes
                            </h3>
                            <p style={{ fontSize: '0.9375rem', opacity: 0.9, lineHeight: 1.6 }}>
                                {currentAssignment.notes || "Follow this routine for best results. Remember to stay hydrated and focus on proper form."}
                            </p>
                            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyItems: 'center', overflow: 'hidden' }}>
                                    {currentAssignment.workout.createdBy.name.charAt(0)}
                                </div>
                                <div style={{ fontSize: '0.8125rem' }}>
                                    <div style={{ opacity: 0.7 }}>Assigned by</div>
                                    <div style={{ fontWeight: 600 }}>{currentAssignment.workout.createdBy.name}</div>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ padding: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.25rem' }}>Progress Tracking</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--muted-foreground)' }}>
                                    <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                                    <span style={{ fontSize: '0.875rem' }}>Plan assigned: {new Date(currentAssignment.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p style={{ fontSize: '0.875rem', fontStyle: 'italic', color: 'var(--muted-foreground)', marginTop: '0.5rem' }}>
                                    Full progress tracking with weight logs and history coming soon in the next update!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function ListIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
        </svg>
    );
}
