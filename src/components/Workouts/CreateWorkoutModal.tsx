"use client";

import { useState } from "react";
import { Plus, Trash2, X, Save } from "lucide-react";
import { createWorkout } from "@/app/actions/workouts";

interface Exercise {
    name: string;
    sets: number;
    reps: string;
    weight: string;
}

export default function CreateWorkoutModal({ onClose }: { onClose: () => void }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [difficulty, setDifficulty] = useState("BEGINNER");
    const [exercises, setExercises] = useState<Exercise[]>([
        { name: "", sets: 3, reps: "12", weight: "" }
    ]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const addExercise = () => {
        setExercises([...exercises, { name: "", sets: 3, reps: "12", weight: "" }]);
    };

    const removeExercise = (index: number) => {
        setExercises(exercises.filter((_, i) => i !== index));
    };

    const updateExercise = (index: number, field: keyof Exercise, value: any) => {
        const newExercises = [...exercises];
        newExercises[index] = { ...newExercises[index], [field]: value };
        setExercises(newExercises);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!name) {
            setError("Workout name is required");
            return;
        }

        if (exercises.some(ex => !ex.name)) {
            setError("All exercises must have a name");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("description", description);
            formData.append("difficulty", difficulty);
            formData.append("exercises", JSON.stringify(exercises));

            const result = await createWorkout(formData);
            if (result.success) {
                onClose();
            } else {
                setError(result.error || "Failed to create workout");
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
            padding: '2rem',
            backdropFilter: 'blur(4px)'
        }}>
            <div className="card" style={{
                width: '100%',
                maxWidth: '800px',
                maxHeight: '90vh',
                overflow: 'auto',
                position: 'relative',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
            }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}
                >
                    <X size={24} />
                </button>

                <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontWeight: '800', letterSpacing: '-0.02em' }}>Design Workout Protocol</h2>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div style={{ padding: '1rem', background: '#fee2e2', color: '#dc2626', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', fontWeight: '600' }}>
                            {error}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <div className="form-group">
                            <label className="form-label" style={{ fontWeight: '700' }}>Routine Name</label>
                            <input
                                className="form-input"
                                placeholder="e.g. Upper Body Strength"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={{ padding: '0.75rem' }}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label" style={{ fontWeight: '700' }}>Target Level</label>
                            <select
                                className="form-input"
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                style={{ padding: '0.75rem' }}
                            >
                                <option value="BEGINNER">Beginner</option>
                                <option value="INTERMEDIATE">Intermediate</option>
                                <option value="ADVANCED">Advanced</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ fontWeight: '700' }}>Training Objectives</label>
                        <textarea
                            className="form-input"
                            style={{ minHeight: '80px', resize: 'vertical', padding: '0.75rem' }}
                            placeholder="Briefly describe the focus of this workout..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div style={{ marginTop: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '800' }}>Exercise Composition</h3>
                                <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Define the sequence of movements for this plan</p>
                            </div>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={addExercise}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: '700' }}
                            >
                                <Plus size={16} /> Add Exercise
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {exercises.map((ex, index) => (
                                <div key={index} style={{
                                    padding: '1.5rem',
                                    background: '#f8fafc',
                                    borderRadius: '1rem',
                                    border: '1px solid var(--border)',
                                    display: 'grid',
                                    gridTemplateColumns: 'minmax(200px, 2fr) 80px 100px 120px auto',
                                    gap: '1rem',
                                    alignItems: 'end',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                }}>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Movement</label>
                                        <input
                                            className="form-input"
                                            value={ex.name}
                                            onChange={(e) => updateExercise(index, "name", e.target.value)}
                                            placeholder="e.g. Bench Press"
                                            style={{ background: 'white' }}
                                        />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Sets</label>
                                        <input
                                            className="form-input"
                                            type="number"
                                            value={ex.sets}
                                            onChange={(e) => updateExercise(index, "sets", e.target.value)}
                                            style={{ background: 'white' }}
                                        />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Reps</label>
                                        <input
                                            className="form-input"
                                            value={ex.reps}
                                            onChange={(e) => updateExercise(index, "reps", e.target.value)}
                                            style={{ background: 'white' }}
                                        />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Target Load</label>
                                        <input
                                            className="form-input"
                                            value={ex.weight}
                                            onChange={(e) => updateExercise(index, "weight", e.target.value)}
                                            placeholder="kg / %"
                                            style={{ background: 'white' }}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeExercise(index)}
                                        style={{ padding: '0.5rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '5px' }}
                                        disabled={exercises.length === 1}
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginTop: '3rem', display: 'flex', gap: '1rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            style={{ flex: 1, textAlign: 'center', height: '3rem', fontWeight: '700' }}
                        >
                            Discard Changes
                        </button>
                        <button
                            type="submit"
                            className="btn-premium"
                            disabled={loading}
                            style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', height: '3rem', fontWeight: '800' }}
                        >
                            <Save size={20} /> {loading ? "Processing..." : "Deploy Workout Strategy"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
