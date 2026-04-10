"use client";

import { useState } from "react";
import { X, Save, Dumbbell, Info } from "lucide-react";
import { assignWorkout } from "@/app/actions/workouts";

interface Workout {
    id: string;
    name: string;
}

interface Member {
    id: string;
    name: string;
}

export default function AssignWorkoutModal({
    member,
    workouts,
    onClose,
    onSuccess
}: {
    member: Member;
    workouts: Workout[];
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [selectedWorkoutId, setSelectedWorkoutId] = useState("");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedWorkoutId) {
            setError("Please select a workout");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const result = await assignWorkout(member.id, selectedWorkoutId, notes);
            if (result.success) {
                onSuccess();
            } else {
                setError(result.error || "Failed to assign workout");
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '2rem'
        }}>
            <div className="card" style={{
                width: '100%',
                maxWidth: '500px',
                position: 'relative',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}
                >
                    <X size={24} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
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
                        <Dumbbell size={20} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Assign Workout</h2>
                        <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>For {member.name}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div style={{ padding: '0.75rem 1rem', background: '#fef2f2', color: '#991b1b', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.8125rem', border: '1px solid #fee2e2' }}>
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Select Workout Plan</label>
                        <select
                            className="form-input"
                            value={selectedWorkoutId}
                            onChange={(e) => setSelectedWorkoutId(e.target.value)}
                            required
                        >
                            <option value="">-- Choose a workout --</option>
                            {workouts.map((w) => (
                                <option key={w.id} value={w.id}>{w.name}</option>
                            ))}
                        </select>
                        {workouts.length === 0 && (
                            <p style={{ fontSize: '0.75rem', color: '#f59e0b', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Info size={12} /> You haven't created any workouts yet.
                            </p>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Special Notes (Optional)</label>
                        <textarea
                            className="form-input"
                            style={{ minHeight: '100px', resize: 'vertical' }}
                            placeholder="e.g. Focus on form during squats..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            style={{ flex: 1, textAlign: 'center' }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-premium"
                            disabled={loading || workouts.length === 0}
                            style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                        >
                            <Save size={18} /> {loading ? "Assigning..." : "Assign Plan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
