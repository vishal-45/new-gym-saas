import { getAllGyms, getGlobalStats, getGlobalActivity } from "@/app/actions/super-admin";
import { protectSuperAdmin } from "@/lib/rbac";
import { Building2, Users, IndianRupee, MapPin, Calendar, Activity, CreditCard, ChevronRight, LifeBuoy } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function SuperAdminDashboard() {
    // Safety check: ensure user is a Super Admin
    await protectSuperAdmin();

    const [stats, gyms, activities] = await Promise.all([
        getGlobalStats(),
        getAllGyms(),
        getGlobalActivity(5)
    ]);

    const statCards = [
        { label: "Total Gyms", value: stats.totalGyms.toString(), icon: Building2, color: "#2563eb" },
        { label: "Global Members", value: stats.totalMembers.toString(), icon: Users, color: "#10b981" },
        { label: "Platform Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: IndianRupee, color: "#f59e0b" },
        { label: "Open Inquiries", value: stats.openTickets.toString(), icon: LifeBuoy, color: "#ef4444" },
    ];

    return (
        <div className="super-admin-page" style={{ padding: "2rem" }}>
            <div className="page-header" style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1 style={{ fontSize: "2rem", fontWeight: "700" }}>Global Platform Management</h1>
                    <p style={{ color: "var(--muted-foreground)" }}>Overview of all tenants and global activity.</p>
                </div>
                <Link href="/super-admin/gyms/new" className="btn-premium">
                    + Add New Gym
                </Link>
            </div>

            <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
                {statCards.map((stat) => (
                    <div key={stat.label} className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ padding: "0.75rem", borderRadius: "0.75rem", backgroundColor: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={24} />
                            </div>
                            <span style={{ fontSize: "1.5rem", fontWeight: "700" }}>{stat.value}</span>
                        </div>
                        <span style={{ color: "var(--muted-foreground)", fontWeight: "500" }}>{stat.label}</span>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) 1fr', gap: '2rem' }}>
                <div className="left-column">
                    <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1.5rem" }}>Registered Gyms</h2>
                    <div className="card" style={{ padding: "0", overflow: "hidden" }}>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Gym Name</th>
                                    <th>Plan & Status</th>
                                    <th>Users</th>
                                    <th>Joined</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {gyms.map((gym: any) => (
                                    <tr key={gym.id}>
                                        <td>
                                            <div style={{ fontWeight: "600" }}>{gym.name}</div>
                                            <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>ID: {gym.id}</div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                <span className={`status-badge ${gym.subscriptionPlan === 'FREE' ? 'status-expired' : 'status-active'}`} style={{ width: 'fit-content' }}>
                                                    {gym.subscriptionPlan}
                                                </span>
                                                <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <CreditCard size={10} /> {gym.subscriptionStatus}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ fontSize: '0.875rem' }}>
                                                <strong>{gym._count.members}</strong> members<br />
                                                <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{gym._count.staff} staff</span>
                                            </div>
                                        </td>
                                        <td>{new Date(gym.createdAt).toLocaleDateString()}</td>
                                        <td style={{ textAlign: "right" }}>
                                            <Link href={`/super-admin/gyms/${gym.id}`} className="btn-icon">
                                                <ChevronRight size={18} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="right-column">
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={20} style={{ color: 'var(--primary)' }} /> Recent Activity
                    </h2>
                    <div className="card" style={{ padding: "1.25rem" }}>
                        {activities.length === 0 ? (
                            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem' }}>
                                No recent activity recorded.
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                {activities.map((activity: any) => (
                                    <div key={activity.id} style={{ borderLeft: '2px solid var(--border)', paddingLeft: '1rem', position: 'relative' }}>
                                        <div style={{
                                            width: '8px',
                                            height: '8px',
                                            background: 'var(--primary)',
                                            borderRadius: '50%',
                                            position: 'absolute',
                                            left: '-5px',
                                            top: '5px'
                                        }}></div>
                                        <div style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginBottom: '0.25rem' }}>
                                            {activity.gymName || activity.type}
                                        </div>
                                        <p style={{ fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.4 }}>
                                            {activity.message}
                                        </p>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginTop: '0.4rem' }}>
                                            {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <button className="btn-secondary" style={{ width: '100%', marginTop: '1.5rem', fontSize: '0.75rem' }}>
                            View All Activity
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
