"use client";

import { useState } from "react";
import { updateGymSubscription } from "@/app/actions/super-admin";
import { CreditCard, Save, RefreshCw } from "lucide-react";

export default function SubscriptionManagement({
    gymId,
    currentPlan,
    currentStatus
}: {
    gymId: string;
    currentPlan: string;
    currentStatus: string;
}) {
    const [plan, setPlan] = useState(currentPlan);
    const [status, setStatus] = useState(currentStatus);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleUpdate() {
        setLoading(true);
        setMessage("");
        try {
            await updateGymSubscription(gymId, plan, status);
            setMessage("Subscription updated successfully!");
        } catch (error) {
            setMessage("Failed to update subscription.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card">
            <h3 style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CreditCard size={18} /> Plan Subscription
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                    <label style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "block", marginBottom: "0.5rem" }}>Current Plan</label>
                    <select
                        value={plan}
                        onChange={(e) => setPlan(e.target.value)}
                        className="form-input"
                        disabled={loading}
                    >
                        <option value="FREE">FREE</option>
                        <option value="PRO">PRO</option>
                        <option value="ENTERPRISE">ENTERPRISE</option>
                    </select>
                </div>

                <div>
                    <label style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "block", marginBottom: "0.5rem" }}>Billing Status</label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="form-input"
                        disabled={loading}
                    >
                        <option value="TRIALING">TRIALING</option>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="PAST_DUE">PAST_DUE</option>
                        <option value="CANCELED">CANCELED</option>
                    </select>
                </div>

                {message && (
                    <div style={{
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        fontSize: '0.8125rem',
                        background: message.includes('failed') ? '#fef2f2' : '#f0fdf4',
                        color: message.includes('failed') ? '#991b1b' : '#166534',
                        border: `1px solid ${message.includes('failed') ? '#fee2e2' : '#dcfce7'}`
                    }}>
                        {message}
                    </div>
                )}

                <button
                    onClick={handleUpdate}
                    className="btn-premium"
                    disabled={loading || (plan === currentPlan && status === currentStatus)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                    {loading ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                    {loading ? "Updating..." : "Save Changes"}
                </button>
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                Manual updates here will bypass automated billing checks. Use with caution.
            </div>
        </div>
    );
}
