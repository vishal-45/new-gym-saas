import prisma from "@/lib/prisma";
import { getPlans } from "@/app/actions/plans";
import { createSubscription, getMemberSubscriptions } from "@/app/actions/subscriptions";
import { createPayment } from "@/app/actions/payments";
import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, User, Mail, Phone, Calendar as CalendarIcon, CreditCard, ShieldCheck, IndianRupee, Edit } from "lucide-react";
import AssignPlanForm from "@/components/AssignPlanForm";
import { calculateProRatedBilling } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function MemberDetailsPage({ params }: { params: { id: string } }) {
    const { orgId } = await auth();
    const { id } = await params;

    if (!orgId) return <div className="card">Loading organization...</div>;

    const member = await prisma.member.findUnique({
        where: { id, gymId: orgId },
    });

    if (!member) return <div className="card">Member not found.</div>;

    let subscriptions: any[] = [];
    let activeSubscription: any = null;
    let plans: any[] = [];

    try {
        subscriptions = await getMemberSubscriptions(id);
        activeSubscription = subscriptions.find((s: any) => s.status === "ACTIVE") as any;
        plans = await getPlans();
    } catch (error) {
        console.warn("Failed to fetch member details data during build:", error);
    }

    async function handleAssign(data: { planId: string; proRate: boolean; customAmount?: number }) {
        "use server";

        const planId = data.planId;
        const plan = await prisma.membershipPlan.findUnique({ where: { id: planId } });
        if (!plan) throw new Error("Plan not found");

        let endDate = undefined;
        let amountToRecord = plan.price;

        if (data.proRate) {
            const billing = calculateProRatedBilling(plan.price);
            endDate = billing.billingCycleEnd;
            amountToRecord = billing.suggestedPrice;
        }

        await createSubscription({
            memberId: id,
            planId,
            startDate: new Date(),
            customEndDate: endDate
        });

        // Automatically record pro-rated payment if chosen
        if (data.proRate) {
            await createPayment({
                memberId: id,
                amount: amountToRecord,
                method: "CASH", // Default to cash for pro-rata, can be adjusted
                description: `Pro-rated payment for ${plan.name}`
            });
        }

        redirect(`/admin/members/${id}`);
    }

    async function handleRecordPayment(formData: FormData) {
        "use server";
        const amount = parseFloat(formData.get("amount") as string);
        const method = formData.get("method") as string;
        await createPayment({
            memberId: id,
            amount,
            method,
        });
    }

    return (
        <div className="member-details-page">
            <Link href="/admin/members" className="back-link" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted-foreground)", marginBottom: "1.5rem", textDecoration: "none" }}>
                <ChevronLeft size={18} />
                Back to Members
            </Link>

            <div className="details-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "2rem" }}>
                {/* Profile Card */}
                <div className="card profile-card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    <div className="profile-header" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <div className="avatar-placeholder" style={{ width: "64px", height: "64px", fontSize: "1.5rem" }}>
                            {member.name.charAt(0)}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <h2 style={{ fontSize: "1.5rem" }}>{member.name}</h2>
                                <Link href={`/admin/members/${id}/edit`} className="btn-icon" title="Edit Member Information">
                                    <Edit size={18} />
                                </Link>
                            </div>
                            <span className={`status-badge status-${member.status.toLowerCase()}`}>{member.status}</span>
                        </div>
                    </div>

                    <div className="info-list" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <div className="info-item" style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--foreground)" }}>
                            <Mail size={18} style={{ color: "var(--muted-foreground)" }} />
                            <span>{member.email || "No email provided"}</span>
                        </div>
                        <div className="info-item" style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--foreground)" }}>
                            <Phone size={18} style={{ color: "var(--muted-foreground)" }} />
                            <span>{member.phone || "No phone provided"}</span>
                        </div>
                        <div className="info-item" style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--foreground)" }}>
                            <CalendarIcon size={18} style={{ color: "var(--muted-foreground)" }} />
                            <span>Joined on {new Date(member.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                    {/* Current Subscription */}
                    <div className="card">
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
                            <ShieldCheck className="text-primary" />
                            <h3>Current Subscription</h3>
                        </div>

                        {activeSubscription ? (
                            <div className="active-sub-info" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", background: "#f8fafc", borderRadius: "0.75rem", border: "1px solid var(--border)" }}>
                                <div>
                                    <h4 style={{ fontSize: "1.125rem" }}>{activeSubscription.plan.name}</h4>
                                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.875rem" }}>
                                        Valid until {new Date(activeSubscription.endDate).toLocaleDateString()}
                                    </p>
                                </div>
                                <div style={{ textAlign: "right" }}>
                                    <div className="plan-price" style={{ margin: 0 }}>
                                        <span className="currency" style={{ fontSize: "0.875rem" }}>₹</span>
                                        <span className="amount" style={{ fontSize: "1.5rem" }}>{activeSubscription.plan.price}</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ textAlign: "center", padding: "2rem", color: "var(--muted-foreground)", background: "#f8fafc", borderRadius: "0.75rem", border: "1px dashed var(--border)" }}>
                                No active subscription found.
                            </div>
                        )}
                    </div>

                    {/* Assign New Plan form */}
                    <div className="card">
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
                            <CreditCard className="text-primary" />
                            <h3>Assign New Plan</h3>
                        </div>

                        <AssignPlanForm
                            plans={plans}
                            memberId={id}
                            onAssign={handleAssign}
                        />
                    </div>

                    {/* Record Payment form */}
                    <div className="card">
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
                            <IndianRupee className="text-primary" />
                            <h3>Record Payment</h3>
                        </div>

                        <form action={handleRecordPayment}>
                            <div className="form-group">
                                <label className="form-label">Amount (₹)</label>
                                <input
                                    name="amount"
                                    type="number"
                                    step="0.01"
                                    className="form-input"
                                    required
                                    defaultValue={activeSubscription?.plan?.price || ""}
                                    placeholder="e.g. 1499"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Payment Method</label>
                                <select name="method" className="form-input" required>
                                    <option value="CASH">CASH</option>
                                    <option value="UPI">UPI</option>
                                    <option value="CARD">CARD</option>
                                    <option value="ONLINE">ONLINE</option>
                                </select>
                            </div>
                            <button type="submit" className="btn-premium" style={{ width: "100%" }}>
                                Confirm Payment
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
