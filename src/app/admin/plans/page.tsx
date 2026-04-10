import { getPlans, createPlan, deletePlan } from "@/app/actions/plans";
import { Plus, Tag, Clock, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PlansPage() {
    let plans: any[] = [];
    try {
        plans = await getPlans();
    } catch (error) {
        console.warn("Failed to fetch plans during build:", error);
    }

    async function handleCreate(formData: FormData) {
        "use server";
        const data = {
            name: formData.get("name") as string,
            description: formData.get("description") as string,
            price: parseFloat(formData.get("price") as string),
            duration: parseInt(formData.get("duration") as string),
        };
        await createPlan(data);
    }

    async function handleDelete(planId: string) {
        "use server";
        await deletePlan(planId);
    }

    return (
        <div className="plans-page">
            <div className="page-header">
                <h1>Membership Plans</h1>
                <p>Define the subscription packages for your gym members.</p>
            </div>

            <div className="plans-grid" style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem" }}>
                {/* Create Plan Form */}
                <div className="card">
                    <h3>Create New Plan</h3>
                    <form action={handleCreate} style={{ marginTop: "1.5rem" }}>
                        <div className="form-group">
                            <label className="form-label">Plan Name</label>
                            <input name="name" className="form-input" required placeholder="e.g. Monthly Pro" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Price (₹)</label>
                            <input name="price" type="number" step="0.01" className="form-input" required placeholder="1499" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Duration (Days)</label>
                            <input name="duration" type="number" className="form-input" required placeholder="30" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description (Optional)</label>
                            <textarea name="description" className="form-input" rows={2} style={{ resize: "none" }} placeholder="Gym + Cardio access" />
                        </div>

                        <button type="submit" className="btn-premium" style={{ width: "100%" }}>
                            Create Plan
                        </button>
                    </form>
                </div>

                {/* Plans List */}
                <div className="plans-list grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.5rem" }}>
                    {plans.length === 0 ? (
                        <div className="card" style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted-foreground)", padding: "4rem" }}>
                            No plans created yet. Add your first membership plan.
                        </div>
                    ) : (
                        plans.map((plan: any) => (
                            <div key={plan.id} className="card plan-card" style={{ position: "relative" }}>
                                <div className="plan-header">
                                    <Tag className="plan-icon" size={24} />
                                    <h4 className="plan-title">{plan.name}</h4>
                                </div>
                                <div className="plan-price">
                                    <span className="currency">₹</span>
                                    <span className="amount">{plan.price}</span>
                                </div>
                                <div className="plan-meta">
                                    <Clock size={16} />
                                    <span>{plan.duration} Days Validity</span>
                                </div>
                                {plan.description && <p className="plan-desc">{plan.description}</p>}

                                <form action={handleDelete.bind(null, plan.id)} style={{ position: "absolute", top: "1rem", right: "1rem" }}>
                                    <button type="submit" className="btn-icon delete-btn">
                                        <Trash2 size={18} />
                                    </button>
                                </form>
                            </div>
                        ))
                    )}
                </div>
            </div>

        </div>
    );
}
