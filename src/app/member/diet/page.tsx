import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Utensils, Zap, Flame, Calendar, User } from "lucide-react";
import { getMemberDietPlans } from "@/app/actions/diet";

export default async function MemberDietPage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    const assignments = await getMemberDietPlans();

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: 'var(--shadow)'
                    }}>
                        <Utensils size={24} />
                    </div>
                    <div>
                        <h1>My Diet Plans</h1>
                        <p>Fuel your body with personalized nutrition guides</p>
                    </div>
                </div>
            </div>

            {assignments.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <Utensils size={64} style={{ color: 'var(--muted-foreground)', marginBottom: '1.5rem', opacity: 0.5 }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>No Diet Plans Assigned</h3>
                    <p style={{ color: 'var(--muted-foreground)' }}>
                        Your trainer hasn't assigned any diet plans to you yet.
                        Nutrition is 70% of the game—ask your trainer for a guide!
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {assignments.map((assignment: any) => (
                        <div key={assignment.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                            {/* Plan Header */}
                            <div style={{
                                padding: '2rem',
                                background: 'linear-gradient(to right, #f8fafc, #ffffff)',
                                borderBottom: '1px solid var(--border)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                flexWrap: 'wrap',
                                gap: '1.5rem'
                            }}>
                                <div style={{ minWidth: '300px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#059669', marginBottom: '0.5rem' }}>
                                        <Zap size={18} fill="#059669" />
                                        <span style={{ fontWeight: '700', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Plan</span>
                                    </div>
                                    <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>{assignment.dietPlan.name}</h2>
                                    <p style={{ color: 'var(--muted-foreground)', marginBottom: '1.5rem' }}>{assignment.dietPlan.description}</p>

                                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--foreground)', fontSize: '0.875rem', fontWeight: '600' }}>
                                            <User size={16} className="text-primary" />
                                            <span>Assigned by {assignment.dietPlan.createdBy.name}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                                            <Calendar size={16} />
                                            <span>{new Date(assignment.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{
                                    background: 'white',
                                    padding: '1.5rem',
                                    borderRadius: '1rem',
                                    boxShadow: 'var(--shadow-sm)',
                                    border: '1px solid var(--border)',
                                    display: 'flex',
                                    gap: '2rem',
                                    alignItems: 'center'
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
                                            <Flame size={20} />
                                            <span style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                                                {assignment.dietPlan.meals.reduce((s: any, m: any) => s + (m.calories || 0), 0)}
                                            </span>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Daily Calories</span>
                                    </div>
                                </div>
                            </div>

                            {/* Plan Content */}
                            <div style={{ padding: '2rem' }}>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '1.5rem' }}>Meals & Nutrition</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {assignment.dietPlan.meals.map((meal: any) => (
                                        <div key={meal.id} style={{
                                            display: 'grid',
                                            gridTemplateColumns: '150px 1fr 200px',
                                            gap: '1.5rem',
                                            padding: '1.25rem',
                                            background: '#f8fafc',
                                            borderRadius: '0.75rem',
                                            alignItems: 'center',
                                            border: '1px solid transparent',
                                            transition: 'all 0.2s hover',
                                        }}>
                                            <div style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '0.875rem' }}>
                                                {meal.time}
                                            </div>
                                            <div style={{ fontWeight: '600', color: 'var(--foreground)' }}>
                                                {meal.description}
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', fontWeight: '700' }}>
                                                <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                                                    {meal.calories || 0} kcal
                                                </div>
                                                <div style={{ background: '#fef3c7', color: '#92400e', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                                                    P: {meal.protein || 0}g
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {assignment.notes && (
                                    <div style={{ marginTop: '2rem', padding: '1rem', background: '#fffbeb', borderRadius: '0.75rem', border: '1px solid #fef3c7' }}>
                                        <h4 style={{ fontSize: '0.875rem', fontWeight: '700', color: '#92400e', marginBottom: '0.25rem' }}>Trainer Notes:</h4>
                                        <p style={{ color: '#92400e', fontSize: '0.875rem' }}>{assignment.notes}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
