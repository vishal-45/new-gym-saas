import { getMembers } from "@/app/actions/members";
import { Plus, Search, Filter, Eye, Edit } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
    let members: any[] = [];
    try {
        members = await getMembers();
    } catch (error) {
        console.warn("Failed to fetch members during build:", error);
    }

    return (
        <div className="members-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1>Members</h1>
                    <p>View and manage all members registered in your gym.</p>
                </div>
                <Link href="/admin/members/new" className="btn-premium">
                    <Plus size={20} style={{ marginRight: "0.5rem" }} />
                    Add Member
                </Link>
            </div>

            <div className="members-actions card" style={{ marginBottom: "2rem", display: "flex", gap: "1rem", padding: "1rem", flexWrap: 'wrap' }}>
                <div className="search-wrap" style={{ flex: '1 1 300px', position: "relative" }}>
                    <Search size={18} className="search-icon" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)" }} />
                    <input className="form-input" placeholder="Search by name, email or phone..." style={{ paddingLeft: "40px", width: '100%' }} />
                </div>
                <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                    <Filter size={18} />
                    Filter
                </button>
            </div>

            <div className="card" style={{ padding: "0", overflow: "hidden" }}>
                <div className="premium-table-container" style={{ overflowX: 'auto' }}>
                    <table className="premium-table" style={{ minWidth: '800px' }}>
                        <thead>
                            <tr>
                                <th>Member Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Status</th>
                                <th>Joined Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
                                        No members found. Start by adding your first member.
                                    </td>
                                </tr>
                            ) : (
                                members.map((member: any) => (
                                    <tr key={member.id}>
                                        <td>
                                            <div className="member-name-cell">
                                                <div className="avatar-placeholder">
                                                    {member.name.charAt(0)}
                                                </div>
                                                <span style={{ fontWeight: 600 }}>{member.name}</span>
                                            </div>
                                        </td>
                                        <td>{member.email || "—"}</td>
                                        <td>{member.phone || "—"}</td>
                                        <td>
                                            <span className={`status-badge status-${member.status.toLowerCase()}`}>
                                                {member.status}
                                            </span>
                                        </td>
                                        <td>{new Date(member.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className="table-actions" style={{ display: "flex", gap: "0.5rem" }}>
                                                <Link href={`/admin/members/${member.id}`} className="btn-icon" title="View Details">
                                                    <Eye size={18} />
                                                </Link>
                                                <Link href={`/admin/members/${member.id}/edit`} className="btn-icon" title="Edit Member">
                                                    <Edit size={18} />
                                                </Link>
                                            </div>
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
