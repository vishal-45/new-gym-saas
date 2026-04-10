"use client";

import { useState } from "react";
import RazorpayCheckout from "@/components/RazorpayCheckout";
import UPIPayment from "@/components/Payments/UPIPayment";
import { CreditCard, CheckCircle2 } from "lucide-react";

export default function MembershipPlans({
    plans,
    gym,
}: {
    plans: any[],
    gym: any
}) {
    const [selectedPlan, setSelectedPlan] = useState<any>(null);

    const provider = gym.paymentProvider;

    return (
        <div style={{ marginBottom: "3rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <CreditCard size={20} className="text-primary" />
                <h2 style={{ fontSize: "1.25rem", fontWeight: "700" }}>
                    {selectedPlan ? `Complete Payment: ${selectedPlan.name}` : "Renew or Upgrade Plan"}
                </h2>
            </div>

            {selectedPlan && provider === "MANUAL_UPI" ? (
                <div>
                    <button
                        onClick={() => setSelectedPlan(null)}
                        style={{ marginBottom: "1.5rem", background: "none", border: "none", color: "var(--primary)", cursor: "pointer", fontWeight: "600" }}
                    >
                        ← Select a different plan
                    </button>
                    <UPIPayment
                        upiId={gym.upiId}
                        amount={selectedPlan.price}
                        planName={selectedPlan.name}
                        planId={selectedPlan.id}
                    />
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                    {plans.map((plan) => (
                        <div key={plan.id} className="card" style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            border: "1px solid var(--border)",
                            transition: "all 0.2s",
                        }}>
                            <div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <h3 style={{ fontSize: "1.125rem", fontWeight: "800" }}>{plan.name}</h3>
                                    <div style={{ background: "#eff6ff", color: "var(--primary)", padding: "0.2rem 0.6rem", borderRadius: "6px", fontSize: "0.7rem", fontWeight: "700" }}>
                                        {plan.duration} Days
                                    </div>
                                </div>
                                <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)", marginTop: "0.5rem", marginBottom: "1.5rem" }}>
                                    {plan.description || "Full access to gym facilities."}
                                </p>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: "1rem", borderTop: "1px solid var(--border)" }}>
                                <span style={{ fontSize: "1.25rem", fontWeight: "800" }}>₹{plan.price.toLocaleString()}</span>

                                {provider === "RAZORPAY" ? (
                                    <RazorpayCheckout planId={plan.id} planName={plan.name} price={plan.price} />
                                ) : provider === "MANUAL_UPI" ? (
                                    <button
                                        className="btn-premium"
                                        onClick={() => setSelectedPlan(plan)}
                                    >
                                        Select Plan
                                    </button>
                                ) : (
                                    <span style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>Visit gym to pay</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
