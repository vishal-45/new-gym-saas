"use client";

import { useState } from "react";
import { Plus, Dumbbell, Users, Trash2, LayoutGrid, List } from "lucide-react";
import CreateWorkoutModal from "./CreateWorkoutModal";
import { deleteWorkout } from "@/app/actions/workouts";

interface Exercise {
    id: string;
    name: string;
    sets: number;
    reps: string;
    weight: string | null;
    order: number;
}

interface Workout {
    id: string;
    name: string;
    description: string | null;
    difficulty: string;
    exercises: Exercise[];
    _count: {
        assignments: number;
    };
    createdAt: Date;
}

export default function WorkoutLibrary({ initialWorkouts }: { initialWorkouts: any[] }) {
    const [workouts, setWorkouts] = useState<Workout[]>(initialWorkouts);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete the workout "${name}"?`)) {
            const result = await deleteWorkout(id);
            if (result.success) {
                setWorkouts(workouts.filter(w => w.id !== id));
            } else {
                alert(result.error);
            }
        }
    };

    return (
        <div className="workout-library">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--secondary)', padding: '0.25rem', borderRadius: '0.5rem' }}>
                    <button
                        onClick={() => setViewMode("grid")}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '0.375rem',
                            border: 'none',
                            background: viewMode === "grid" ? "white" : "transparent",
                            color: viewMode === "grid" ? "var(--primary)" : "var(--muted-foreground)",
                            cursor: 'pointer',
                            display: 'flex',
                            boxShadow: viewMode === "grid" ? "var(--shadow-sm)" : "none"
                        }}
                    >
                        <LayoutGrid size={20} />
                    </button>
                    <button
                        onClick={() => setViewMode("list")}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '0.375rem',
                            border: 'none',
                            background: viewMode === "list" ? "white" : "transparent",
                            color: viewMode === "list" ? "var(--primary)" : "var(--muted-foreground)",
                            cursor: 'pointer',
                            display: 'flex',
                            boxShadow: viewMode === "list" ? "var(--shadow-sm)" : "none"
                        }}
                    >
                        <List size={20} />
                    </button>
                </div>

                <button
                    className="btn-premium"
                    onClick={() => setShowCreateModal(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Plus size={20} /> Create Workout
                </button>
            </div>

            {workouts.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <Dumbbell size={64} style={{ color: 'var(--muted-foreground)', marginBottom: '1.5rem', opacity: 0.5 }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>No Workouts Found</h3>
                    <p style={{ color: 'var(--muted-foreground)', marginBottom: '2rem' }}>
                        You haven't created any workout plans yet.
                    </p>
                    <button className="btn-secondary" onClick={() => setShowCreateModal(true)}>
                        Create Your First Plan
                    </button>
                </div>
            ) : viewMode === "grid" ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {workouts.map((workout) => (
                        <div key={workout.id} className="card stat-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span className={`status-badge ${workout.difficulty === "BEGINNER" ? "status-active" :
                                    workout.difficulty === "INTERMEDIATE" ? "status-frozen" : "status-expired"
                                    }`} style={{ fontSize: '0.7rem' }}>
                                    {workout.difficulty}
                                </span>
                                <button
                                    onClick={() => handleDelete(workout.id, workout.name)}
                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.6 }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>{workout.name}</h3>
                            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
                                {workout.description || "No description provided."}
                            </p>

                            <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: 'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                                    <Dumbbell size={16} />
                                    <span>{workout.exercises.length} Exercises</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                                    <Users size={16} />
                                    <span>{workout._count.assignments} assigned</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table className="premium-table">
                        <thead>
                            <tr>
                                <th>Workout Name</th>
                                <th>Difficulty</th>
                                <th>Exercises</th>
                                <th>Assignments</th>
                                <th>Created</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {workouts.map((workout) => (
                                <tr key={workout.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{workout.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{workout.description?.substring(0, 50)}...</div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${workout.difficulty === "BEGINNER" ? "status-active" :
                                            workout.difficulty === "INTERMEDIATE" ? "status-frozen" : "status-expired"
                                            }`}>
                                            {workout.difficulty}
                                        </span>
                                    </td>
                                    <td>{workout.exercises.length}</td>
                                    <td>{workout._count.assignments}</td>
                                    <td>{new Date(workout.createdAt).toLocaleDateString()}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => handleDelete(workout.id, workout.name)}
                                                className="btn-icon"
                                                style={{ color: '#ef4444' }}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showCreateModal && (
                <CreateWorkoutModal onClose={() => {
                    setShowCreateModal(false);
                    window.location.reload();
                }} />
            )}
        </div>
    );
}
