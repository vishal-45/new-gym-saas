import { getTrainers, deleteTrainer } from "@/app/actions/trainers";
import { createStaffWithInvitation } from "@/app/actions/staff-invitation";
import { UsersRound, Plus, Mail, Phone, Trash2, Award, Send } from "lucide-react";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export default async function TrainersPage() {
    let trainers: any[] = [];
    try {
        trainers = await getTrainers();
    } catch (error) {
        console.warn("Failed to fetch trainers during build:", error);
    }

    async function handleCreateTrainer(formData: FormData) {
        "use server";
        // Add role as TRAINER
        formData.append("role", "TRAINER");
        const result = await createStaffWithInvitation(formData);
        revalidatePath("/admin/trainers");
        return result;
    }

    async function handleDeleteTrainer(id: string) {
        "use server";
        await deleteTrainer(id);
    }

    return (
        <div className="trainers-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1>Trainer Management</h1>
                    <p>Manage your gym's professional coaching staff.</p>
                </div>
            </div>

            <div className="trainers-grid" style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem" }}>
                {/* Add Trainer Form */}
                <div className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
                        <UsersRound className="text-primary" />
                        <h3>Add New Trainer</h3>
                    </div>

                    <div style={{
                        padding: "1rem",
                        background: "#eff6ff",
                        border: "1px solid #3b82f6",
                        borderRadius: "0.5rem",
                        marginBottom: "1.5rem",
                        fontSize: "0.875rem"
                    }}>
                        <strong>📧 Invitation System:</strong> An email will be automatically sent to the trainer with a secure link to set up their account and password.
                    </div>

                    <form action={handleCreateTrainer}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input name="name" className="form-input" required placeholder="e.g. Vikram Singh" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input name="email" type="email" className="form-input" required placeholder="vikram@gym.com" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Phone Number</label>
                            <input name="phone" className="form-input" placeholder="+91 98765 00000" />
                        </div>

                        <button type="submit" className="btn-premium" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                            <Send size={18} />
                            Send Invitation Email
                        </button>
                    </form>
                </div>

                {/* Trainers List */}
                <div className="card" style={{ padding: "0", overflow: "hidden" }}>
                    <table className="premium-table">
                        <thead>
                            <tr>
                                <th>Trainer</th>
                                <th>Contact Info</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {trainers.length === 0 ? (
                                <tr>
                                    <td colSpan={4} style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
                                        No trainers registered yet.
                                    </td>
                                </tr>
                            ) : (
                                trainers.map((trainer: any) => (
                                    <tr key={trainer.id}>
                                        <td>
                                            <div className="member-name-cell">
                                                <div className="avatar-placeholder" style={{ background: "var(--secondary)", color: "var(--primary)" }}>
                                                    {trainer.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: "600" }}>{trainer.name}</div>
                                                    <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                                        <Award size={12} />
                                                        Professional Coach
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.875rem" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                                    <Mail size={14} style={{ color: "var(--muted-foreground)" }} />
                                                    {trainer.email}
                                                </div>
                                                {trainer.phone && (
                                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                                        <Phone size={14} style={{ color: "var(--muted-foreground)" }} />
                                                        {trainer.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="status-badge status-active">Active</span>
                                        </td>
                                        <td>
                                            <form action={handleDeleteTrainer.bind(null, trainer.id)}>
                                                <button type="submit" className="btn-icon delete-btn">
                                                    <Trash2 size={18} />
                                                </button>
                                            </form>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
