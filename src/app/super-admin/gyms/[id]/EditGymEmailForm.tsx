"use client";

import { useState } from "react";
import { updateGymEmail } from "@/app/actions/super-admin";
import { Mail, Loader2, Check, Pencil, X } from "lucide-react";

export default function EditGymEmailForm({ gymId, initialEmail }: { gymId: string, initialEmail: string | null }) {
    const [isEditing, setIsEditing] = useState(false);
    const [email, setEmail] = useState(initialEmail || "");
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsLoading(true);
        try {
            await updateGymEmail(gymId, email);
            setSuccess(true);
            setIsEditing(false);
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error("Failed to update email:", error);
            alert("Failed to update email");
        } finally {
            setIsLoading(false);
        }
    }

    if (!isEditing) {
        return (
            <div>
                <label style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                    Email
                    <button
                        onClick={() => setIsEditing(true)}
                        className="btn-icon"
                        style={{ padding: "2px", height: "auto", color: "var(--primary)" }}
                        title="Edit Email"
                    >
                        <Pencil size={12} />
                    </button>
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Mail size={16} color={success ? "#10b981" : "currentColor"} />
                    <span style={{ color: success ? "#10b981" : "inherit" }}>
                        {email || <span className="placeholder-text">No email set</span>}
                    </span>
                    {success && <Check size={14} color="#10b981" />}
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} style={{ marginBottom: "1rem" }}>
            <label style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", display: "block", marginBottom: "0.25rem" }}>
                Update Email
            </label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    style={{ padding: "0.25rem 0.5rem", fontSize: "0.875rem" }}
                    placeholder="gym@example.com"
                    disabled={isLoading}
                    required
                />
                <button
                    type="submit"
                    className="btn-primary"
                    style={{ padding: "0.25rem 0.5rem" }}
                    disabled={isLoading}
                >
                    {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                </button>
                <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: "0.25rem 0.5rem" }}
                    onClick={() => {
                        setIsEditing(false);
                        setEmail(initialEmail || "");
                    }}
                    disabled={isLoading}
                >
                    <X size={16} />
                </button>
            </div>
        </form>
    );
}
