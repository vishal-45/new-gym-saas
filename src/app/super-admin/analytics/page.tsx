import { BarChart3, TrendingUp, Users, DollarSign, Building2, CreditCard } from "lucide-react";
import { getPlatformAnalytics, getGlobalStats } from "@/app/actions/super-admin";

export default async function PlatformAnalytics() {
    const [analytics, stats] = await Promise.all([
        getPlatformAnalytics(),
        getGlobalStats()
    ]);

    const maxRevenue = Math.max(...analytics.trends.map(t => t.revenue), 1);
    const maxGyms = Math.max(...analytics.trends.map(t => t.gyms), 1);

    return (
        <div style={{ padding: '2rem' }}>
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
                        <BarChart3 size={24} />
                    </div>
                    <h1>Platform Insights</h1>
                </div>
                <p style={{ color: 'var(--muted-foreground)' }}>Track global growth, revenue trends, and user engagement metrics.</p>
            </div>

            {/* Top Level Summary */}
            <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "2.5rem" }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '10px', background: '#dcfce7', color: '#166534' }}>
                        <DollarSign size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, textTransform: 'uppercase' }}>Total ARR</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>₹{(stats.totalRevenue * 12).toLocaleString()}</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '10px', background: '#eff6ff', color: '#1e40af' }}>
                        <Building2 size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, textTransform: 'uppercase' }}>Live Tenancy</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{stats.totalGyms} Gyms</div>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '10px', background: '#fef3c7', color: '#92400e' }}>
                        <Users size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, textTransform: 'uppercase' }}>Global Users</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{stats.totalMembers}</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                {/* Revenue & Growth Chart */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Monthly Performance</h3>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--primary)' }}></div>
                                <span style={{ color: 'var(--muted-foreground)' }}>Revenue</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#10b981' }}></div>
                                <span style={{ color: 'var(--muted-foreground)' }}>Gyms</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingBottom: '2rem', position: 'relative' }}>
                        {/* Y-Axis Lines */}
                        <div style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none' }}>
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} style={{
                                    position: 'absolute',
                                    bottom: `${i * 33}%`,
                                    width: '100%',
                                    borderBottom: '1px dashed var(--border)',
                                    opacity: 0.5
                                }}></div>
                            ))}
                        </div>

                        {analytics.trends.map((t, idx) => (
                            <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '100%', width: '100%', justifyContent: 'center' }}>
                                    <div style={{
                                        width: '12px',
                                        height: `${(t.revenue / maxRevenue) * 100}%`,
                                        background: 'var(--grad-primary)',
                                        borderRadius: '4px 4px 0 0',
                                        transition: 'all 0.5s ease',
                                        minHeight: '4px'
                                    }} title={`Revenue: ₹${t.revenue}`}></div>
                                    <div style={{
                                        width: '12px',
                                        height: `${(t.gyms / maxGyms) * 100}%`,
                                        background: '#10b981',
                                        borderRadius: '4px 4px 0 0',
                                        transition: 'all 0.5s ease',
                                        minHeight: '4px'
                                    }} title={`Gyms: ${t.gyms}`}></div>
                                </div>
                                <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', fontWeight: 500 }}>{t.month}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Plan Distribution */}
                <div className="card">
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '2rem' }}>Subscription Distribution</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {analytics.planDistribution.map((p, idx) => {
                            const percentage = (p.count / stats.totalGyms) * 100;
                            const colors = {
                                FREE: { color: '#64748b', bg: '#f1f5f9' },
                                PRO: { color: '#2563eb', bg: '#eff6ff' },
                                ENTERPRISE: { color: '#7c3aed', bg: '#f5f3ff' }
                            }[p.plan] || { color: '#2563eb', bg: '#eff6ff' };

                            return (
                                <div key={idx}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <CreditCard size={14} style={{ color: colors.color }} />
                                            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{p.plan}</span>
                                        </div>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>{p.count} Gyms</span>
                                    </div>
                                    <div style={{ width: '100%', height: '8px', background: 'var(--secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{
                                            width: `${percentage}%`,
                                            height: '100%',
                                            background: colors.color,
                                            borderRadius: '4px',
                                            transition: 'width 1s ease'
                                        }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ marginTop: '2.5rem', padding: '1.25rem', background: 'var(--grad-dark)', borderRadius: '12px', color: 'white' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <TrendingUp size={18} style={{ color: '#10b981' }} />
                            <span style={{ fontWeight: 600 }}>Growth Insight</span>
                        </div>
                        <p style={{ fontSize: '0.8125rem', opacity: 0.8, lineHeight: 1.5 }}>
                            Your platform has seen a <strong>{((analytics.trends[analytics.trends.length - 1].gyms / maxGyms) * 10).toFixed(1)}%</strong> growth in new subscriptions this month compared to your 6-month peak.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
