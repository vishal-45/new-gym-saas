import { getRevenueStats, getMembershipStats } from "@/app/actions/reports";
import { TrendingUp, Users, IndianRupee, PieChart, Download } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
    let revenueData: any[] = [];
    let membershipData: any[] = [];
    try {
        revenueData = await getRevenueStats();
        membershipData = await getMembershipStats();
    } catch (error) {
        console.warn("Failed to fetch reports data during build:", error);
    }

    const totalRevenue = revenueData.reduce((acc, curr) => acc + curr.revenue, 0);
    const totalMembers = membershipData[membershipData.length - 1]?.count || 0;

    return (
        <div className="reports-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1>Analytics & Reports</h1>
                    <p>Gain insights into your gym's performance and growth.</p>
                </div>
                <button className="btn-premium">
                    <Download size={20} style={{ marginRight: "0.5rem" }} />
                    Download PDF Report
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: "2.5rem" }}>
                <div className="card stat-card">
                    <div className="stat-header">
                        <div className="stat-icon" style={{ backgroundColor: "#10b98115", color: "#10b981" }}>
                            <TrendingUp size={24} />
                        </div>
                        <span className="stat-value">₹{totalRevenue.toLocaleString()}</span>
                    </div>
                    <span className="stat-label">Total Cumulative Revenue</span>
                </div>
                <div className="card stat-card">
                    <div className="stat-header">
                        <div className="stat-icon" style={{ backgroundColor: "#2563eb15", color: "#2563eb" }}>
                            <Users size={24} />
                        </div>
                        <span className="stat-value">{totalMembers}</span>
                    </div>
                    <span className="stat-label">Total Active Members</span>
                </div>
            </div>

            <div className="reports-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
                {/* Revenue Growth Chart (CSS-based) */}
                <div className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem" }}>
                        <IndianRupee className="text-primary" size={20} />
                        <h3 style={{ margin: 0 }}>Revenue by Month</h3>
                    </div>

                    <div className="chart-container" style={{ height: "300px", display: "flex", alignItems: "flex-end", gap: "1.5rem", padding: "1rem 2rem", background: "#f8fafc", borderRadius: "0.75rem", border: "1px solid var(--border)" }}>
                        {revenueData.length === 0 ? (
                            <p style={{ width: "100%", textAlign: "center", color: "var(--muted-foreground)" }}>Not enough data for visualization.</p>
                        ) : (
                            revenueData.map((data, idx) => {
                                const maxRevenue = Math.max(...revenueData.map(d => d.revenue));
                                const height = (data.revenue / (maxRevenue || 1)) * 100;
                                return (
                                    <div key={idx} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
                                        <div className="chart-bar" style={{ width: "100%", height: `${height}%`, background: "var(--primary)", borderRadius: "0.25rem 0.25rem 0 0", position: "relative" }}>
                                            <span style={{ position: "absolute", top: "-25px", left: "50%", transform: "translateX(-50%)", fontSize: "0.75rem", fontWeight: "700" }}>₹{data.revenue}</span>
                                        </div>
                                        <span style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", fontWeight: "600" }}>{data.month}</span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Member Growth Chart (CSS-based) */}
                <div className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem" }}>
                        <PieChart className="text-primary" size={20} />
                        <h3 style={{ margin: 0 }}>Member Growth</h3>
                    </div>

                    <div className="chart-container" style={{ height: "300px", display: "flex", alignItems: "flex-end", gap: "1.5rem", padding: "1rem 2rem", background: "#f8fafc", borderRadius: "0.75rem", border: "1px solid var(--border)" }}>
                        {membershipData.length === 0 ? (
                            <p style={{ width: "100%", textAlign: "center", color: "var(--muted-foreground)" }}>Not enough data for visualization.</p>
                        ) : (
                            membershipData.map((data, idx) => {
                                const maxCount = Math.max(...membershipData.map(d => d.count));
                                const height = (data.count / (maxCount || 1)) * 100;
                                return (
                                    <div key={idx} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
                                        <div className="chart-bar" style={{ width: "100%", height: `${height}%`, background: "var(--accent)", borderRadius: "0.25rem 0.25rem 0 0", position: "relative" }}>
                                            <span style={{ position: "absolute", top: "-25px", left: "50%", transform: "translateX(-50%)", fontSize: "0.75rem", fontWeight: "700" }}>{data.count}</span>
                                        </div>
                                        <span style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", fontWeight: "600" }}>{data.month}</span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
