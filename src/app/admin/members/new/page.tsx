import { createMember } from "@/app/actions/members";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default function NewMemberPage() {
    async function handleCreate(formData: FormData) {
        "use server";

        const data = {
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
        };

        await createMember(data);
        redirect("/admin/members");
    }

    return (
        <div className="new-member-page">
            <div className="page-header">
                <Link href="/admin/members" className="back-link" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted-foreground)", marginBottom: "1rem", textDecoration: "none", fontSize: "0.875rem", fontWeight: "500" }}>
                    <ChevronLeft size={16} />
                    Back to Members
                </Link>
                <h1>Add New Member</h1>
                <p>Register a new trainee to your gym.</p>
            </div>

            <div className="card" style={{ maxWidth: "600px" }}>
                <form action={handleCreate}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            name="name"
                            className="form-input"
                            required
                            placeholder="e.g. Rahul Sharma"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            name="email"
                            type="email"
                            className="form-input"
                            placeholder="rahul@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <input
                            name="phone"
                            className="form-input"
                            placeholder="+91 98765 43210"
                        />
                    </div>

                    <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
                        <Link href="/admin/members" className="btn-secondary" style={{ flex: 1, textAlign: "center" }}>
                            Cancel
                        </Link>
                        <button type="submit" className="btn-premium" style={{ flex: 2 }}>
                            Create Member
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
