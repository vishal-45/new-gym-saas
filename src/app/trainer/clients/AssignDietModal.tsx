"use client";

import { useState } from "react";
import { X, Save, Utensils } from "lucide-react";
import { assignDietPlan } from "@/app/actions/diet";

export default function AssignDietModal({
    member,
    dietPlans,
    onClose,
    onSuccess
}: {
    member: any,
    dietPlans: any[],
    onClose: () => void,
    onSuccess: () => void
}) {
    const [selectedPlanId, setSelectedPlanId] = useState("");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPlanId) return;

        setLoading(true);
        const result = await assignDietPlan(member.id, selectedPlanId, notes);
        setLoading(false);

        if (result.success) {
            onSuccess();
            onClose();
        } else {
            alert(result.error);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="card" style={{ width: '100%', maxWidth: '500px', padding: 0, overflow: 'hidden' }}>
                <div style={{
                    padding: '1.5rem',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'white'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <Utensils size={18} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Assign Diet Plan</h2>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
                    <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>Assigning to:</span>
                        <div style={{ fontWeight: '700', fontSize: '1.125rem' }}>{member.name}</div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Select Diet Plan</label>
                        <select
                            className="form-input"
                            value={selectedPlanId}
                            onChange={(e) => setSelectedPlanId(e.target.value)}
                            required
                        >
                            <option value="">-- Choose a plan --</option>
                            {dietPlans.map((plan) => (
                                <option key={plan.id} value={plan.id}>{plan.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Special Notes (Optional)</label>
                        <textarea
                            className="form-input"
                            placeholder="e.g. Focus on high protein intake this week..."
                            style={{ minHeight: '100px' }}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                        <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-premium"
                            disabled={loading || !selectedPlanId}
                            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                        >
                            <Save size={18} />
                            {loading ? "Assigning..." : "Assign Plan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
