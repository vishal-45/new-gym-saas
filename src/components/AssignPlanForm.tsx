"use client";

import { useState, useEffect } from "react";
import { calculateProRatedBilling } from "@/lib/billing";

interface Plan {
    id: string;
    name: string;
    price: number;
    duration: number;
}

interface AssignPlanFormProps {
    plans: Plan[];
    memberId: string;
    onAssign: (data: { planId: string; proRate: boolean; customAmount?: number }) => Promise<void>;
}

export default function AssignPlanForm({ plans, memberId, onAssign }: AssignPlanFormProps) {
    const [selectedPlanId, setSelectedPlanId] = useState("");
    const [isProRated, setIsProRated] = useState(false);
    const [loading, setLoading] = useState(false);

    const selectedPlan = plans.find(p => p.id === selectedPlanId);
    const billing = selectedPlan ? calculateProRatedBilling(selectedPlan.price) : null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onAssign({
                planId: selectedPlanId,
                proRate: isProRated,
                customAmount: isProRated ? billing?.suggestedPrice : undefined
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label">Choose a membership package</label>
                <select
                    name="planId"
                    className="form-input"
                    required
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                >
                    <option value="">Select a plan...</option>
                    {plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                            {plan.name} - ₹{plan.price} ({plan.duration} days)
                        </option>
                    ))}
                </select>
            </div>

            {selectedPlan && (
                <div className="pro-rata-option card" style={{ padding: '0.75rem', marginBottom: '1.5rem', background: 'var(--accent)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <input
                            type="checkbox"
                            id="proRate"
                            checked={isProRated}
                            onChange={(e) => setIsProRated(e.target.checked)}
                            style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                        />
                        <label htmlFor="proRate" style={{ fontSize: '0.875rem', fontWeight: '500', cursor: 'pointer' }}>
                            Apply Pro-rata for mid-month join
                        </label>
                    </div>
                    {isProRated && billing && (
                        <div style={{ marginTop: '0.75rem', padding: '0.5rem', background: '#fff', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            <p style={{ color: 'var(--muted-foreground)' }}>
                                Suggested Price: <strong>₹{billing.suggestedPrice}</strong>
                            </p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                                (₹{selectedPlan.price} / {billing.totalDaysInMonth} days * {billing.daysRemaining} days remaining)
                            </p>
                            <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--success)' }}>
                                Subscription will sync to 1st of next month.
                            </p>
                        </div>
                    )}
                </div>
            )}

            <button type="submit" disabled={loading || !selectedPlanId} className="btn-premium" style={{ width: "100%" }}>
                {loading ? "Assigning..." : "Assign & Start Subscription"}
            </button>
        </form>
    );
}
