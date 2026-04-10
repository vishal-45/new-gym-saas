"use client";

import { useState } from "react";
import { Plus, Utensils, Users, Trash2, LayoutGrid, List, Flame } from "lucide-react";
import CreateDietModal from "./CreateDietModal";
import { deleteDietPlan } from "@/app/actions/diet";

interface Meal {
    id: string;
    time: string;
    description: string;
    calories: number | null;
    protein: number | null;
    carbs: number | null;
    fats: number | null;
    order: number;
}

interface DietPlan {
    id: string;
    name: string;
    description: string | null;
    meals: Meal[];
    _count: {
        assignments: number;
    };
    createdAt: Date;
}

export default function DietLibrary({ initialDietPlans }: { initialDietPlans: any[] }) {
    const [dietPlans, setDietPlans] = useState<DietPlan[]>(initialDietPlans);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete the diet plan "${name}"?`)) {
            const result = await deleteDietPlan(id);
            if (result.success) {
                setDietPlans(dietPlans.filter(d => d.id !== id));
            } else {
                alert(result.error);
            }
        }
    };

    const calculateTotalCalories = (meals: Meal[]) => {
        return meals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
    };

    return (
        <div className="diet-library">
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
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                >
                    <Plus size={20} /> Create Diet Plan
                </button>
            </div>

            {dietPlans.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <Utensils size={64} style={{ color: 'var(--muted-foreground)', marginBottom: '1.5rem', opacity: 0.5 }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>No Diet Plans Found</h3>
                    <p style={{ color: 'var(--muted-foreground)', marginBottom: '2rem' }}>
                        You haven't created any diet plans yet.
                    </p>
                    <button className="btn-secondary" onClick={() => setShowCreateModal(true)}>
                        Create Your First Plan
                    </button>
                </div>
            ) : viewMode === "grid" ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {dietPlans.map((plan) => (
                        <div key={plan.id} className="card stat-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#dcfce7', color: '#166534', padding: '0.25rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700' }}>
                                    <Flame size={14} />
                                    <span>{calculateTotalCalories(plan.meals)} kcal</span>
                                </div>
                                <button
                                    onClick={() => handleDelete(plan.id, plan.name)}
                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.6 }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>{plan.name}</h3>
                            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>
                                {plan.description || "No description provided."}
                            </p>

                            <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: 'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                                    <Utensils size={16} />
                                    <span>{plan.meals.length} Meals</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                                    <Users size={16} />
                                    <span>{plan._count.assignments} assigned</span>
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
                                <th>Plan Name</th>
                                <th>Meals</th>
                                <th>Total Calories</th>
                                <th>Assignments</th>
                                <th>Created</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dietPlans.map((plan) => (
                                <tr key={plan.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{plan.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{plan.description?.substring(0, 50)}...</div>
                                    </td>
                                    <td>{plan.meals.length}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#059669', fontWeight: '600' }}>
                                            <Flame size={14} />
                                            <span>{calculateTotalCalories(plan.meals)}</span>
                                        </div>
                                    </td>
                                    <td>{plan._count.assignments}</td>
                                    <td>{new Date(plan.createdAt).toLocaleDateString()}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => handleDelete(plan.id, plan.name)}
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
                <CreateDietModal onClose={() => {
                    setShowCreateModal(false);
                    window.location.reload();
                }} />
            )}
        </div>
    );
}
