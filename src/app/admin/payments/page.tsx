import { getPayments } from "@/app/actions/payments";
import { Download, Search, Filter, IndianRupee, TrendingUp, CreditCard } from "lucide-react";
import PendingPayments from "@/components/Payments/PendingPayments";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
    let payments: any[] = [];
    try {
        payments = await getPayments();
    } catch (error) {
        console.warn("Failed to fetch payments during build:", error);
    }

    const pendingPayments = payments.filter(p => p.status === "PENDING");
    const verifiedPayments = payments.filter(p => p.status !== "PENDING");
    const totalRevenue = verifiedPayments.filter(p => p.status === "PAID").reduce((acc: number, curr: any) => acc + curr.amount, 0);

    return (
        <div className="payments-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1>Payments & Billing</h1>
                    <p>Track all transactions and gym revenue.</p>
                </div>
                <button className="btn-premium">
                    <Download size={20} style={{ marginRight: "0.5rem" }} />
                    Export Report
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: "2.5rem" }}>
                <div className="card stat-card">
                    <div className="stat-header">
                        <div className="stat-icon" style={{ backgroundColor: "#10b98115", color: "#10b981" }}>
                            <IndianRupee size={24} />
                        </div>
                        <span className="stat-value">₹{totalRevenue.toLocaleString()}</span>
                    </div>
                    <span className="stat-label">Total Revenue</span>
                </div>
                <div className="card stat-card">
                    <div className="stat-header">
                        <div className="stat-icon" style={{ backgroundColor: "#2563eb15", color: "#2563eb" }}>
                            <TrendingUp size={24} />
                        </div>
                        <span className="stat-value">{payments.length}</span>
                    </div>
                    <span className="stat-label">Total Transactions</span>
                </div>
                <div className="card stat-card">
                    <div className="stat-header">
                        <div className="stat-icon" style={{ backgroundColor: "#7c3aed15", color: "#7c3aed" }}>
                            <CreditCard size={24} />
                        </div>
                        <span className="stat-value">₹{(totalRevenue / (payments.length || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    </div>
                    <span className="stat-label">Avg. Transaction</span>
                </div>
            </div>

            <div className="members-actions card" style={{ marginBottom: "2rem", display: "flex", gap: "1rem", padding: "1rem" }}>
                <div className="search-wrap" style={{ flex: 1, position: "relative" }}>
                    <Search size={18} className="search-icon" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)" }} />
                    <input className="form-input" placeholder="Search transactions..." style={{ paddingLeft: "40px" }} />
                </div>
                <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Filter size={18} />
                    Filter
                </button>
            </div>

            <PendingPayments initialPayments={pendingPayments} />

            <div className="members-actions card" style={{ marginBottom: "2rem", display: "flex", gap: "1rem", padding: "1rem" }}>
                <div className="search-wrap" style={{ flex: 1, position: "relative" }}>
                    <Search size={18} className="search-icon" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)" }} />
                    <input className="form-input" placeholder="Search verified transactions..." style={{ paddingLeft: "40px" }} />
                </div>
                <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Filter size={18} />
                    Filter
                </button>
            </div>

            <div className="card" style={{ padding: "0", overflow: "hidden" }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Transaction ID</th>
                            <th>Member</th>
                            <th>Date</th>
                            <th>Method</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {verifiedPayments.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
                                    No verified payments recorded yet.
                                </td>
                            </tr>
                        ) : (
                            verifiedPayments.map((payment: any) => (
                                <tr key={payment.id}>
                                    <td style={{ fontFamily: "monospace", fontSize: "0.8125rem" }}>
                                        {payment.method === "ONLINE" ? `#${payment.id.slice(-8).toUpperCase()}` : (payment.transactionId || "N/A")}
                                    </td>
                                    <td>
                                        <div className="member-name-cell">
                                            <div className="avatar-placeholder">
                                                {payment.member.name.charAt(0)}
                                            </div>
                                            <span>{payment.member.name}</span>
                                        </div>
                                    </td>
                                    <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`method-tag ${payment.method === 'UPI' ? 'upi' : ''}`}>{payment.method}</span>
                                    </td>
                                    <td style={{ fontWeight: "700", color: "var(--foreground)" }}>₹{payment.amount.toLocaleString()}</td>
                                    <td>
                                        <span className={`status-badge ${payment.status === 'PAID' ? 'status-active' : 'status-expired'}`}>
                                            {payment.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}
