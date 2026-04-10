"use client";

import { useState } from "react";
import { X, Plus, Trash2, Utensils, Save, Sparkles, Flame, Info } from "lucide-react";
import { createDietPlan } from "@/app/actions/diet";

interface MealEntry {
    time: string;
    description: string;
    calories: string;
    protein: string;
    carbs: string;
    fats: string;
}

// Simple heuristic nutritional database for "Automatic Estimator"
const NUTRITION_DB: Record<string, { kcal: number, p: number, c: number, f: number, unit: string }> = {
    "egg": { kcal: 70, p: 6, c: 0.5, f: 5, unit: "piece" },
    "banana": { kcal: 105, p: 1, c: 27, f: 0.4, unit: "piece" },
    "chicken": { kcal: 165, p: 31, c: 0, f: 3.6, unit: "100g" },
    "beef": { kcal: 250, p: 26, c: 0, f: 15, unit: "100g" },
    "rice": { kcal: 130, p: 2.7, c: 28, f: 0.3, unit: "100g" },
    "oat": { kcal: 389, p: 17, c: 66, f: 7, unit: "100g" },
    "whey": { kcal: 120, p: 24, c: 3, f: 1.5, unit: "scoop" },
    "milk": { kcal: 50, p: 3.4, c: 4.8, f: 1.5, unit: "100ml" },
    "almond": { kcal: 579, p: 21, c: 22, f: 50, unit: "100g" },
    "bread": { kcal: 80, p: 3, c: 15, f: 1, unit: "slice" },
    "apple": { kcal: 52, p: 0.3, c: 14, f: 0.2, unit: "piece" },
    "peanut butter": { kcal: 588, p: 25, c: 20, f: 50, unit: "100g" },
    "salmon": { kcal: 208, p: 20, c: 0, f: 13, unit: "100g" }
};

export default function CreateDietModal({ onClose }: { onClose: () => void }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [meals, setMeals] = useState<MealEntry[]>([
        { time: "Breakfast", description: "", calories: "", protein: "", carbs: "", fats: "" }
    ]);
    const [loading, setLoading] = useState(false);
    const [estimating, setEstimating] = useState<number | null>(null);

    const addMeal = () => {
        setMeals([...meals, { time: "", description: "", calories: "", protein: "", carbs: "", fats: "" }]);
    };

    const removeMeal = (index: number) => {
        setMeals(meals.filter((_: MealEntry, i: number) => i !== index));
    };

    const updateMeal = (index: number, field: keyof MealEntry, value: string) => {
        const newMeals = [...meals];
        newMeals[index][field] = value;
        setMeals(newMeals);
    };

    const estimateMacros = async (index: number) => {
        const meal = meals[index];
        if (!meal.description) return;

        setEstimating(index);

        // Simulation of processing time
        await new Promise(r => setTimeout(r, 600));

        let totalKcal = 0, totalP = 0, totalC = 0, totalF = 0;
        const text = meal.description.toLowerCase();

        // Very basic parsing logic: Look for numbers followed by keywords
        Object.keys(NUTRITION_DB).forEach(key => {
            if (text.includes(key)) {
                // Find potential quantity (e.g., "3 eggs" or "100g chicken")
                const regex = new RegExp(`(\\d+)\\s*(?:g|ml|scoop|slice|piece)?\\s*${key}`, 'i');
                const match = text.match(regex);
                let qty = match ? parseFloat(match[1]) : 1;

                // Adjust for unit scale (database uses 100g/unit)
                const factor = NUTRITION_DB[key].unit === "100g" || NUTRITION_DB[key].unit === "100ml" ? qty / 100 : qty;

                totalKcal += NUTRITION_DB[key].kcal * factor;
                totalP += NUTRITION_DB[key].p * factor;
                totalC += NUTRITION_DB[key].c * factor;
                totalF += NUTRITION_DB[key].f * factor;
            }
        });

        if (totalKcal > 0) {
            updateMeal(index, "calories", Math.round(totalKcal).toString());
            updateMeal(index, "protein", Math.round(totalP).toString());
            updateMeal(index, "carbs", Math.round(totalC).toString());
            updateMeal(index, "fats", Math.round(totalF).toString());
        }

        setEstimating(null);
    };

    const calculateGrandTotals = () => {
        return meals.reduce((acc: any, m: MealEntry) => ({
            kcal: acc.kcal + (parseFloat(m.calories) || 0),
            p: acc.p + (parseFloat(m.protein) || 0),
            c: acc.c + (parseFloat(m.carbs) || 0),
            f: acc.f + (parseFloat(m.fats) || 0),
        }), { kcal: 0, p: 0, c: 0, f: 0 });
    };

    const totals = calculateGrandTotals();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("description", description);
        formData.append("meals", JSON.stringify(meals));

        const result = await createDietPlan(formData);
        setLoading(false);

        if (result.success) {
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
            backdropFilter: 'blur(8px)'
        }}>
            <div className="card" style={{
                width: '100%',
                maxWidth: '900px',
                maxHeight: '90vh',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                padding: 0,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{
                    padding: '1.5rem 2rem',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'white',
                    zIndex: 10
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}>
                            <Utensils size={20} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>Nutritional Architect</h2>
                            <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: '500' }}>Design high-performance diet plans</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'var(--secondary)', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ overflowY: 'auto', padding: '2rem', flex: 1, background: '#fcfcfc' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
                        <div className="form-group">
                            <label className="form-label" style={{ fontWeight: '700', color: 'var(--foreground)' }}>Plan Identity</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. Muscle Building Diet (Stage 1)"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={{ fontSize: '1.125rem', padding: '0.75rem 1rem' }}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" style={{ fontWeight: '700', color: 'var(--foreground)' }}>Goals & Focus</label>
                            <input
                                className="form-input"
                                placeholder="e.g. High protein, clean fats..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                style={{ padding: '0.75rem 1rem' }}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '800' }}>Daily Meal Structure</h3>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)' }}>Break down the day's nutrition step-by-step</p>
                            </div>
                            <button
                                type="button"
                                onClick={addMeal}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.6rem 1.25rem',
                                    background: 'var(--foreground)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '0.75rem',
                                    fontWeight: '700',
                                    fontSize: '0.875rem',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                }}
                            >
                                <Plus size={18} /> Add New Meal
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {meals.map((meal: MealEntry, index: number) => (
                                <div key={index} style={{
                                    padding: '2rem',
                                    background: 'white',
                                    borderRadius: '1rem',
                                    border: '1px solid var(--border)',
                                    position: 'relative',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                    transition: 'transform 0.2s'
                                }}>
                                    {meals.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeMeal(index)}
                                            style={{
                                                position: 'absolute',
                                                top: '1rem',
                                                right: '1rem',
                                                background: '#fee2e2',
                                                border: 'none',
                                                color: '#ef4444',
                                                cursor: 'pointer',
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}

                                    <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                        <div>
                                            <label style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--muted-foreground)', marginBottom: '0.5rem', display: 'block', textTransform: 'uppercase' }}>Meal Slot</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="e.g. Breakfast"
                                                value={meal.time}
                                                onChange={(e) => updateMeal(index, "time", e.target.value)}
                                                style={{ fontWeight: '600' }}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                                <label style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--muted-foreground)', display: 'block', textTransform: 'uppercase' }}>Food Items</label>
                                                <button
                                                    type="button"
                                                    onClick={() => estimateMacros(index)}
                                                    disabled={estimating === index || !meal.description}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.4rem',
                                                        fontSize: '0.7rem',
                                                        fontWeight: '700',
                                                        color: '#059669',
                                                        background: '#dcfce7',
                                                        border: 'none',
                                                        padding: '0.2rem 0.6rem',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        opacity: !meal.description ? 0.5 : 1
                                                    }}
                                                >
                                                    <Sparkles size={12} />
                                                    {estimating === index ? "Syncing..." : "Smart Estimate"}
                                                </button>
                                            </div>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="e.g. 3 Eggs, 100g Oats, 1 Banana"
                                                value={meal.description}
                                                onChange={(e) => updateMeal(index, "description", e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
                                        <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem' }}>
                                            <label style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--muted-foreground)', marginBottom: '0.25rem', display: 'block', textTransform: 'uppercase' }}>Calories</label>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <Flame size={14} className="text-primary" style={{ opacity: 0.5 }} />
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    placeholder="kcal"
                                                    value={meal.calories}
                                                    onChange={(e) => updateMeal(index, "calories", e.target.value)}
                                                    style={{ border: 'none', background: 'transparent', padding: 0, fontWeight: '700', fontSize: '1.125rem' }}
                                                />
                                            </div>
                                        </div>
                                        <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem' }}>
                                            <label style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--muted-foreground)', marginBottom: '0.25rem', display: 'block', textTransform: 'uppercase' }}>Protein</label>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{ fontWeight: '800', color: 'var(--primary)', opacity: 0.5 }}>P</span>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    placeholder="g"
                                                    value={meal.protein}
                                                    onChange={(e) => updateMeal(index, "protein", e.target.value)}
                                                    style={{ border: 'none', background: 'transparent', padding: 0, fontWeight: '700', fontSize: '1.125rem' }}
                                                />
                                            </div>
                                        </div>
                                        <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem' }}>
                                            <label style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--muted-foreground)', marginBottom: '0.25rem', display: 'block', textTransform: 'uppercase' }}>Carbs</label>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{ fontWeight: '800', color: '#b45309', opacity: 0.5 }}>C</span>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    placeholder="g"
                                                    value={meal.carbs}
                                                    onChange={(e) => updateMeal(index, "carbs", e.target.value)}
                                                    style={{ border: 'none', background: 'transparent', padding: 0, fontWeight: '700', fontSize: '1.125rem' }}
                                                />
                                            </div>
                                        </div>
                                        <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem' }}>
                                            <label style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--muted-foreground)', marginBottom: '0.25rem', display: 'block', textTransform: 'uppercase' }}>Fats</label>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{ fontWeight: '800', color: '#059669', opacity: 0.5 }}>F</span>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    placeholder="g"
                                                    value={meal.fats}
                                                    onChange={(e) => updateMeal(index, "fats", e.target.value)}
                                                    style={{ border: 'none', background: 'transparent', padding: 0, fontWeight: '700', fontSize: '1.125rem' }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </form>

                {/* Footer with Summary */}
                <div style={{
                    padding: '1.5rem 2rem',
                    borderTop: '1px solid var(--border)',
                    background: 'white',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 -10px 20px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.5rem 1rem', background: '#f0fdf4', borderRadius: '1rem', border: '1px solid #dcfce7' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontWeight: '900', fontSize: '1.125rem', color: '#166534' }}>{totals.kcal.toLocaleString()}</div>
                                <div style={{ fontSize: '0.6rem', fontWeight: '800', color: '#166534', textTransform: 'uppercase' }}>Total Kcal</div>
                            </div>
                            <div style={{ width: '1px', height: '24px', background: '#dcfce7' }}></div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontWeight: '800', fontSize: '0.875rem', color: '#166534' }}>{totals.p}g</div>
                                    <div style={{ fontSize: '0.6rem', fontWeight: '700', color: '#166534' }}>PRO</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontWeight: '800', fontSize: '0.875rem', color: '#166534' }}>{totals.c}g</div>
                                    <div style={{ fontSize: '0.6rem', fontWeight: '700', color: '#166534' }}>CHO</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontWeight: '800', fontSize: '0.875rem', color: '#166534' }}>{totals.f}g</div>
                                    <div style={{ fontSize: '0.6rem', fontWeight: '700', color: '#166534' }}>FAT</div>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--muted-foreground)', fontSize: '0.75rem' }}>
                            <Info size={14} />
                            <span>Values estimated based on qty/title</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button type="button" className="btn-secondary" onClick={onClose} disabled={loading} style={{ borderRadius: '0.75rem', padding: '0.75rem 1.5rem', fontWeight: '700' }}>
                            Discard
                        </button>
                        <button
                            type="button"
                            className="btn-premium"
                            onClick={handleSubmit}
                            disabled={loading}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                background: 'var(--grad-primary)',
                                borderRadius: '0.75rem',
                                padding: '0.75rem 2rem',
                                fontWeight: '800',
                                color: 'white',
                                border: 'none',
                                cursor: 'pointer',
                                boxShadow: '0 8px 16px -4px rgba(37, 99, 235, 0.4)'
                            }}
                        >
                            {loading ? (
                                <>Processing...</>
                            ) : (
                                <>
                                    <Save size={20} /> Deploy Diet Plan
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
