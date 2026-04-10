import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import MembershipPlans from "./MembershipPlans";
import { CreditCard, History, ShieldCheck, Zap } from "lucide-react";

export default async function MemberPaymentsPage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // 1. Find the member and gym settings
    const member = await prisma.member.findFirst({
        where: {
            OR: [
                { clerkId: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        },
        include: {
            gym: true,
            subscriptions: {
                include: { plan: true },
                orderBy: { endDate: 'desc' },
                take: 1
            }
        }
    });

    if (!member || !member.gym) {
        return (
            <div className="dashboard-content">
                <div className="card">
                    <p className="placeholder-text">Member account or gym not found.</p>
                </div>
            </div>
        );
    }

    const currentSub = member.subscriptions[0];
    const isPlanActive = currentSub ? new Date(currentSub.endDate) > new Date() : false;

    // 2. Fetch gym's membership plans if any payment provider is enabled
    const availablePlans = (member.gym.paymentProvider !== "NONE" || member.gym.razorpayEnabled)
        ? await prisma.membershipPlan.findMany({ where: { gymId: member.gymId } })
        : [];

    // 3. Fetch payment history
    const payments = await prisma.payment.findMany({
        where: { memberId: member.id },
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: '800', letterSpacing: '-0.025em' }}>Payments & Subscriptions</h1>
                    <p style={{ color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>Manage your membership and view transaction history.</p>
                </div>
            </div>

            {/* ── Membership Status ────────────────────────── */}
            <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: 'white', padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            width: '48px', height: '48px', borderRadius: '12px',
                            background: isPlanActive ? 'var(--grad-primary)' : 'rgba(255,255,255,0.1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0
                        }}>
                            <Zap size={24} color={isPlanActive ? 'white' : '#64748b'} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.65rem', fontWeight: '700', textTransform: 'uppercase', opacity: 0.7, letterSpacing: '0.05em' }}>Current Plan</p>
                            <h2 style={{ fontSize: '1.125rem', fontWeight: '700' }}>
                                {currentSub ? currentSub.plan.name : "No Active Plan"}
                            </h2>
                        </div>
                    </div>

                    <div style={{ textAlign: 'left', minWidth: '140px' }}>
                        {currentSub ? (
                            <>
                                <p style={{ fontSize: '0.65rem', fontWeight: '700', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{isPlanActive ? "Expires On" : "Expired On"}</p>
                                <p style={{ fontSize: '1rem', fontWeight: '700', color: isPlanActive ? '#10b981' : '#ef4444' }}>
                                    {new Date(currentSub.endDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                </p>
                            </>
                        ) : (
                            <p style={{ color: '#ef4444', fontWeight: '800', fontSize: '0.875rem', textTransform: 'uppercase' }}>Membership Inactive</p>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Membership Plans (Online or Manual) ────────── */}
            {(member.gym.paymentProvider !== "NONE" || member.gym.razorpayEnabled) && availablePlans.length > 0 && (
                <MembershipPlans plans={availablePlans} gym={member.gym} />
            )}

            {/* ── Payment History ─────────────────────────── */}
            <div style={{ marginTop: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <History size={20} color="var(--muted-foreground)" />
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Payment History</h2>
                </div>

                {payments.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                        <p className="placeholder-text">No payment records found.</p>
                    </div>
                ) : (
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div className="premium-table-container" style={{ overflowX: 'auto' }}>
                            <table className="premium-table" style={{ minWidth: '600px' }}>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Description</th>
                                        <th>Amount</th>
                                        <th>Method</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td style={{ fontSize: '0.875rem' }}>{new Date(payment.createdAt).toLocaleDateString()}</td>
                                            <td style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>{payment.description || "Membership Plan"}</td>
                                            <td style={{ fontWeight: 700 }}>₹{payment.amount.toLocaleString()}</td>
                                            <td>
                                                <span style={{
                                                    fontSize: '0.7rem',
                                                    fontWeight: '800',
                                                    padding: '0.15rem 0.5rem',
                                                    borderRadius: '4px',
                                                    background: payment.method === 'ONLINE' ? '#e0e7ff' : '#f1f5f9',
                                                    color: payment.method === 'ONLINE' ? '#3730a3' : '#475569'
                                                }}>
                                                    {payment.method}
                                                </span>
                                            </td>
                                            <td>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.3rem',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '700',
                                                    color: payment.status === 'PAID' ? '#10b981' : payment.status === 'PENDING' ? '#f59e0b' : '#ef4444'
                                                }}>
                                                    {payment.status === 'PAID' && <ShieldCheck size={14} />}
                                                    {payment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
