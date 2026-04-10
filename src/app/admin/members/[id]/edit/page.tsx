import { getMember, updateMember } from "@/app/actions/members";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditMemberPage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const member = await getMember(id);

    if (!member) {
        notFound();
    }

    async function handleUpdate(formData: FormData) {
        "use server";

        const data = {
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: formData.get("phone") as string,
            status: formData.get("status") as string,
        };

        await updateMember(id, data);
        redirect(`/admin/members/${id}`);
    }

    return (
        <div className="edit-member-page">
            <div className="page-header">
                <Link href={`/admin/members/${id}`} className="back-link" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted-foreground)", marginBottom: "1rem", textDecoration: "none", fontSize: "0.875rem", fontWeight: "500" }}>
                    <ChevronLeft size={16} />
                    Back to Member Details
                </Link>
                <h1>Edit Member</h1>
                <p>Update information for {member.name}.</p>
            </div>

            <div className="card" style={{ maxWidth: "600px" }}>
                <form action={handleUpdate}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            name="name"
                            className="form-input"
                            required
                            defaultValue={member.name}
                            placeholder="e.g. Rahul Sharma"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            name="email"
                            type="email"
                            className="form-input"
                            defaultValue={member.email || ""}
                            placeholder="rahul@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <input
                            name="phone"
                            className="form-input"
                            defaultValue={member.phone || ""}
                            placeholder="+91 98765 43210"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Status</label>
                        <select name="status" className="form-input" defaultValue={member.status}>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">INACTIVE</option>
                            <option value="EXPIRED">EXPIRED</option>
                        </select>
                    </div>

                    <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
                        <Link href={`/admin/members/${id}`} className="btn-secondary" style={{ flex: 1, textAlign: "center" }}>
                            Cancel
                        </Link>
                        <button type="submit" className="btn-premium" style={{ flex: 2 }}>
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
