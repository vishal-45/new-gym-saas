import { getAttendance } from "@/app/actions/attendance";
import { getMembers } from "@/app/actions/members";
import { markAttendance } from "@/app/actions/attendance";
import { Calendar as CalendarIcon, Search, UserCheck, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
    let attendanceRecords: any[] = [];
    let members: any[] = [];

    try {
        attendanceRecords = await getAttendance();
        members = await getMembers();
    } catch (error) {
        console.warn("Failed to fetch attendance data during build:", error);
    }

    async function handleManualCheckIn(formData: FormData) {
        "use server";
        const memberId = formData.get("memberId") as string;
        try {
            await markAttendance({ memberId });
        } catch (error: any) {
            // In a real app, we'd handle this with better UI feedback
            console.error(error.message);
        }
    }

    return (
        <div className="attendance-page">
            <div className="page-header">
                <h1>Attendance Tracking</h1>
                <p>Manage daily member check-ins and attendance history.</p>
            </div>

            <div className="attendance-grid-responsive" style={{ display: "grid", gap: "2rem" }}>
                {/* Quick Check-in */}
                <div className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
                        <UserCheck className="text-primary" />
                        <h3>Quick Check-in</h3>
                    </div>

                    <form action={handleManualCheckIn}>
                        <div className="form-group">
                            <label className="form-label">Search Member</label>
                            <select name="memberId" className="form-input" required>
                                <option value="">Select member to check-in...</option>
                                {members.map((member: any) => (
                                    <option key={member.id} value={member.id}>
                                        {member.name} ({member.phone || "No phone"})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn-premium" style={{ width: "100%" }}>
                            Check-in Now
                        </button>
                    </form>
                </div>

                {/* Daily Log */}
                <div className="card" style={{ padding: "0", overflow: "hidden" }}>
                    <div className="card-header-responsive" style={{ padding: "1.5rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: 'wrap', gap: '0.75rem' }}>
                        <h3 style={{ margin: 0 }}>Today's Attendance</h3>
                        <div className="date-badge" style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--muted-foreground)" }}>
                            <CalendarIcon size={16} />
                            {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                    </div>

                    <div className="premium-table-container" style={{ overflowX: 'auto' }}>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Member</th>
                                    <th>Check-in Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceRecords.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
                                            No check-ins today.
                                        </td>
                                    </tr>
                                ) : (
                                    attendanceRecords.map((record: any) => (
                                        <tr key={record.id}>
                                            <td>
                                                <div className="member-name-cell">
                                                    <div className="avatar-placeholder">
                                                        {record.member.name.charAt(0)}
                                                    </div>
                                                    <span style={{ fontWeight: 600 }}>{record.member.name}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted-foreground)" }}>
                                                    <Clock size={14} />
                                                    {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="status-badge status-active">
                                                    Present
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
