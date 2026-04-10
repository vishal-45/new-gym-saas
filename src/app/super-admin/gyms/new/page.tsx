"use client";

import { useTransition } from "react";
import { createGym } from "@/app/actions/super-admin-gym";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewGymPage() {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        startTransition(async () => {
            try {
                const result = await createGym(formData);
                if (result.success) {
                    alert(`Gym created and invitation sent!\n\nThe owner has been invited via email.`);
                    router.push("/super-admin");
                }
            } catch (error) {
                console.error(error);
                alert("Failed to create gym.");
            }
        });
    }

    return (
        <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
            <div className="page-header" style={{ marginBottom: "2rem" }}>
                <Link href="/super-admin" style={{ color: "var(--muted-foreground)", textDecoration: "none", fontSize: "0.875rem", marginBottom: "0.5rem", display: "inline-block" }}>
                    &larr; Back to Dashboard
                </Link>
                <h1 style={{ fontSize: "2rem", fontWeight: "700" }}>Provision New Gym</h1>
                <p style={{ color: "var(--muted-foreground)" }}>Create a new gym organization and invite the owner via email.</p>
            </div>

            <div className="card">
                <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

                    <div className="form-group">
                        <label className="form-label" style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>Gym Name</label>
                        <input name="name" type="text" className="input-field" placeholder="e.g. Spartan Fitness" required style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid var(--border)" }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>Business Email</label>
                        <input name="email" type="email" className="input-field" placeholder="contact@spartan.com" required style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid var(--border)" }} />
                    </div>

                    <hr style={{ border: "0", borderTop: "1px solid var(--border)", margin: "0.5rem 0" }} />

                    <h3 style={{ fontSize: "1.2rem", fontWeight: "600" }}>Primary Owner Details</h3>

                    <div className="form-group">
                        <label className="form-label" style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>Owner Full Name</label>
                        <input name="ownerName" type="text" className="input-field" placeholder="John Doe" required style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid var(--border)" }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>Owner Personal Email</label>
                        <input name="ownerEmail" type="email" className="input-field" placeholder="john@gmail.com" required style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid var(--border)" }} />
                        <p style={{ fontSize: "0.8rem", color: "var(--muted-foreground)", marginTop: "0.25rem" }}>
                            The owner will use this email to claim their gym account.
                        </p>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1rem" }}>
                        <Link href="/super-admin" className="btn-secondary" style={{ padding: "0.75rem 1.5rem", textDecoration: "none" }}>
                            Cancel
                        </Link>
                        <button type="submit" className="btn-premium" disabled={isPending} style={{ padding: "0.75rem 1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            {isPending ? <Loader2 className="animate-spin" size={20} /> : null}
                            {isPending ? "Creating..." : "Create Tenant Gym"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
