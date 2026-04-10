import { deleteGym, getGymDetails } from "@/app/actions/super-admin";
import { protectSuperAdmin } from "@/lib/rbac";
import { redirect } from "next/navigation";
import Link from "next/link";
import EditGymEmailForm from "./EditGymEmailForm";
import SubscriptionManagement from "./SubscriptionManagement";
import {
    ChevronLeft,
    Trash2,
    Globe,
    Mail,
    Phone,
    User,
    IndianRupee,
    Users,
    Building,
    Calendar,
    CreditCard
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SuperAdminGymDetails({ params }: { params: Promise<{ id: string }> }) {
    await protectSuperAdmin();
    const { id } = await params;
    const gym = await getGymDetails(id);

    if (!gym) {
        return (
            <div style={{ padding: "3rem", textAlign: "center" }}>
                <h1>Gym not found</h1>
                <Link href="/super-admin" className="btn-secondary" style={{ marginTop: "1rem", display: "inline-block" }}>
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    async function handleDelete() {
        "use server";
        await deleteGym(id);
    }

    // Identify owner
    const owner = gym.staff.length > 0 ? gym.staff[0] : null;

    return (
        <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
                <div>
                    <Link href="/super-admin" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted-foreground)", marginBottom: "1rem", textDecoration: "none" }}>
                        <ChevronLeft size={16} />
                        Back to Global Dashboard
                    </Link>
                    <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginBottom: "0.5rem" }}>{gym.name}</h1>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", color: "var(--muted-foreground)" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            <Building size={14} />
                            ID: {gym.id}
                        </span>
                        <span>•</span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            <Calendar size={14} />
                            Joined {new Date(gym.createdAt).toLocaleDateString()}
                        </span>
                    </div>
                </div>

                <form action={handleDelete}>
                    <button
                        type="submit"
                        className="btn-premium"
                        style={{
                            backgroundColor: "#ef4444",
                            color: "white",
                            border: "none",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem"
                        }}
                    // In a real app, add a JS confirmation dialog here
                    >
                        <Trash2 size={18} />
                        Delete Tenant Gym
                    </button>
                </form>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "2rem" }}>
                {/* Left Column: Stats & Activity */}
                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>

                    {/* Stats Row */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
                        <div className="card" style={{ padding: "1.5rem" }}>
                            <div style={{ color: "var(--muted-foreground)", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <IndianRupee size={16} /> Total Revenue
                            </div>
                            <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>₹{gym.totalRevenue.toLocaleString()}</div>
                        </div>
                        <div className="card" style={{ padding: "1.5rem" }}>
                            <div style={{ color: "var(--muted-foreground)", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <Users size={16} /> Members
                            </div>
                            <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{gym._count.members}</div>
                        </div>
                        <div className="card" style={{ padding: "1.5rem" }}>
                            <div style={{ color: "var(--muted-foreground)", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <User size={16} /> Staff
                            </div>
                            <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{gym._count.staff}</div>
                        </div>
                    </div>

                    {/* Recent Payments */}
                    <div className="card">
                        <h3 style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <CreditCard size={18} /> Recent Transactions
                        </h3>
                        {gym.recentPayments.length === 0 ? (
                            <p className="placeholder-text">No payments recorded yet.</p>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                {gym.recentPayments.map((payment: any) => (
                                    <div key={payment.id} style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        padding: "1rem 0",
                                        borderBottom: "1px solid var(--border)"
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: "600" }}>{payment.member.name}</div>
                                            <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>
                                                {new Date(payment.createdAt).toLocaleDateString()} via {payment.method}
                                            </div>
                                        </div>
                                        <div style={{ fontWeight: "700" }}>
                                            ₹{payment.amount}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Key Info */}
                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                    {/* Subscription Management */}
                    <SubscriptionManagement
                        gymId={gym.id}
                        currentPlan={gym.subscriptionPlan}
                        currentStatus={gym.subscriptionStatus}
                    />

                    {/* Owner Details */}
                    <div className="card">
                        <h3 style={{ marginBottom: "1rem" }}>Gym Owner</h3>
                        {owner ? (
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
                                    <div className="avatar-placeholder" style={{ width: "48px", height: "48px", fontSize: "1.2rem" }}>
                                        {owner.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: "700" }}>{owner.name}</div>
                                        <div style={{ fontSize: "0.8rem", color: "var(--primary)", background: "var(--primary-glow)", padding: "0.1rem 0.5rem", borderRadius: "1rem", display: "inline-block" }}>
                                            OWNER
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.9rem" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <Mail size={14} color="var(--muted-foreground)" />
                                        {owner.email}
                                    </div>
                                    {owner.phone && (
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                            <Phone size={14} color="var(--muted-foreground)" />
                                            {owner.phone}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="placeholder-text">No owner found.</p>
                        )}
                    </div>

                    {/* Contact Info */}
                    <div className="card">
                        <h3 style={{ marginBottom: "1rem" }}>Contact Info</h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            <EditGymEmailForm gymId={gym.id} initialEmail={gym.email} />
                            {gym.contact && (
                                <div>
                                    <label style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "block", marginBottom: "0.25rem" }}>Phone</label>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <Phone size={16} /> {gym.contact}
                                    </div>
                                </div>
                            )}
                            {gym.address && (
                                <div>
                                    <label style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "block", marginBottom: "0.25rem" }}>Address</label>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <Globe size={16} /> {gym.address}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
