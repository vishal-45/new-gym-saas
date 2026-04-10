import { getGlobalActivity } from "@/app/actions/super-admin";
import { protectSuperAdmin } from "@/lib/rbac";
import { Activity, Building2, CreditCard, UserPlus, Search, Filter, Clock } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function GlobalActivityPage() {
    await protectSuperAdmin();
    const activities = await getGlobalActivity(50);

    const getTypeStyles = (type: string) => {
        switch (type) {
            case 'GYM_CREATED':
                return { icon: Building2, color: '#2563eb', bg: '#eff6ff' };
            case 'SUBSCRIPTION_UPDATED':
                return { icon: CreditCard, color: '#f59e0b', bg: '#fffbeb' };
            case 'MEMBER_JOINED':
                return { icon: UserPlus, color: '#10b981', bg: '#ecfdf5' };
            default:
                return { icon: Activity, color: '#64748b', bg: '#f8fafc' };
        }
    };

    return (
        <div className="activity-page" style={{ padding: '2rem' }}>
            <div className="page-header" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'var(--grad-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                    }}>
                        <Activity size={24} />
                    </div>
                    <h1>Audit Logs</h1>
                </div>
                <p style={{ color: 'var(--muted-foreground)' }}>Monitor all platform-wide events and system activities.</p>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
                            <input
                                type="text"
                                placeholder="Search logs..."
                                style={{ padding: '0.5rem 0.75rem 0.5rem 2.25rem', borderRadius: '0.5rem', border: '1px solid var(--border)', fontSize: '0.875rem', width: '300px' }}
                            />
                        </div>
                        <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                            <Filter size={14} /> Filter
                        </button>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                        Showing latest 50 activities
                    </div>
                </div>

                <div className="activity-list">
                    {activities.length === 0 ? (
                        <div style={{ padding: '5rem', textAlign: 'center' }}>
                            <Activity size={48} style={{ color: 'var(--muted-foreground)', marginBottom: '1rem', opacity: 0.2 }} />
                            <p style={{ color: 'var(--muted-foreground)' }}>No activity logs found yet.</p>
                        </div>
                    ) : (
                        activities.map((activity: any) => {
                            const styles = getTypeStyles(activity.type);
                            const Icon = styles.icon;

                            return (
                                <div key={activity.id} style={{
                                    padding: '1.25rem 1.5rem',
                                    borderBottom: '1px solid var(--border)',
                                    display: 'grid',
                                    gridTemplateColumns: 'min-content 1fr min-content',
                                    gap: '1.5rem',
                                    alignItems: 'center',
                                    transition: 'background 0.2s'
                                }} className="hover-activity">
                                    <div style={{
                                        width: '44px',
                                        height: '44px',
                                        borderRadius: '12px',
                                        background: styles.bg,
                                        color: styles.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Icon size={20} />
                                    </div>

                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                            <span style={{ fontWeight: 600, fontSize: '1rem' }}>{activity.message}</span>
                                            {activity.gymName && (
                                                <Link
                                                    href={`/super-admin/gyms/${activity.gymId}`}
                                                    style={{
                                                        fontSize: '0.75rem',
                                                        color: 'var(--primary)',
                                                        background: 'var(--primary-glow)',
                                                        padding: '0.1rem 0.6rem',
                                                        borderRadius: '1rem',
                                                        textDecoration: 'none',
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    {activity.gymName}
                                                </Link>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <span style={{ color: styles.color, fontWeight: 600, fontSize: '0.75rem' }}>{activity.type}</span>
                                            <span>•</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Clock size={12} />
                                                {new Date(activity.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <button
                                            className="btn-secondary"
                                            style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}
                                        >
                                            Details
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                    Audit logs are retained for 90 days. For older records, please contact engineering.
                </p>
            </div>
        </div>
    );
}
