"use client";

import { useState } from "react";
import { verifyPayment, rejectPayment } from "@/app/actions/payments";
import { CheckCircle2, XCircle, Clock, Smartphone, User, Calendar, IndianRupee, ExternalLink } from "lucide-react";

export default function PendingPayments({ initialPayments }: { initialPayments: any[] }) {
    const [payments, setPayments] = useState(initialPayments);
    const [processing, setProcessing] = useState<string | null>(null);

    const handleVerify = async (id: string) => {
        if (!confirm("Are you sure you want to approve this payment? This will activate the member's subscription.")) return;

        setProcessing(id);
        try {
            const result = await verifyPayment(id);
            if (result.success) {
                setPayments(payments.filter(p => p.id !== id));
            }
        } catch (error: any) {
            alert(error.message);
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async (id: string) => {
        if (!confirm("Are you sure you want to reject this payment?")) return;

        setProcessing(id);
        try {
            const result = await rejectPayment(id);
            if (result.success) {
                setPayments(payments.filter(p => p.id !== id));
            }
        } catch (error: any) {
            alert(error.message);
        } finally {
            setProcessing(null);
        }
    };

    if (payments.length === 0) return null;

    return (
        <div style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <Clock size={20} color="#f59e0b" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Pending Verification ({payments.length})</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem' }}>
                {payments.map((payment) => (
                    <div key={payment.id} className="card" style={{
                        border: '1px solid #fde68a',
                        background: '#fffbeb',
                        padding: '1.5rem',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div className="avatar-placeholder" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                                    {payment.member.name.charAt(0)}
                                </div>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '1rem' }}>{payment.member.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Submitted {new Date(payment.createdAt).toLocaleString()}</div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: '800', fontSize: '1.25rem', color: 'var(--foreground)' }}>₹{payment.amount.toLocaleString()}</div>
                                <div style={{ fontSize: '0.7rem', fontWeight: '700', color: '#f59e0b', textTransform: 'uppercase' }}>PENDING</div>
                            </div>
                        </div>

                        <div style={{
                            background: 'white',
                            padding: '1rem',
                            borderRadius: '10px',
                            border: '1px solid #fef3c7',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.8125rem', color: 'var(--muted-foreground)' }}>
                                <Smartphone size={14} /> Transaction ID / UTR
                            </div>
                            <div style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '1rem', letterSpacing: '0.05em' }}>
                                {payment.transactionId || "N/A"}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                            <button
                                onClick={() => handleVerify(payment.id)}
                                disabled={processing === payment.id}
                                className="btn-premium"
                                style={{
                                    flex: 1,
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                            >
                                <CheckCircle2 size={18} /> Approve
                            </button>
                            <button
                                onClick={() => handleReject(payment.id)}
                                disabled={processing === payment.id}
                                className="btn-secondary"
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    color: '#dc2626'
                                }}
                            >
                                <XCircle size={18} /> Reject
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
