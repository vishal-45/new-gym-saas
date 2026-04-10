import { getSchedules } from "@/app/actions/classes";
import { Calendar as CalendarIcon, Clock, User, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
    const schedules = await getSchedules();
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    return (
        <div className="schedule-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted-foreground)", marginBottom: "0.5rem" }}>
                        <Link href="/admin/classes" style={{ color: "inherit", textDecoration: "none" }}>Classes</Link>
                        <span>/</span>
                        <span style={{ color: "var(--foreground)", fontWeight: "500" }}>Weekly Schedule</span>
                    </div>
                    <h1>Weekly Class Schedule</h1>
                </div>

                <div className="schedule-controls" style={{ display: "flex", gap: "1rem" }}>
                    <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <ChevronLeft size={18} />
                        Previous Week
                    </button>
                    <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        Next Week
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            <div className="schedule-container card" style={{ padding: "0", overflowX: "auto" }}>
                <div className="schedule-grid" style={{ minWidth: "1000px" }}>
                    <div className="grid-header" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", background: "#f8fafc", borderBottom: "1px solid var(--border)" }}>
                        {days.map(day => (
                            <div key={day} style={{ padding: "1rem", textAlign: "center", fontWeight: "600", color: "var(--muted-foreground)", fontSize: "0.875rem", borderRight: "1px solid var(--border)" }}>
                                {day}
                            </div>
                        ))}
                    </div>

                    <div className="grid-content" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", minHeight: "500px" }}>
                        {days.map((day, index) => {
                            const daySchedules = schedules.filter((s: any) => s.dayOfWeek === index + 1);
                            return (
                                <div key={day} className="day-column" style={{ borderRight: "1px solid var(--border)", padding: "1rem", background: index % 2 === 0 ? "transparent" : "#fcfdfe" }}>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                        {daySchedules.length === 0 ? (
                                            <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", textAlign: "center", fontStyle: "italic", marginTop: "2rem" }}>
                                                No classes
                                            </div>
                                        ) : (
                                            daySchedules.map((s: any) => (
                                                <div key={s.id} className="schedule-item" style={{ background: "white", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid var(--border)", borderLeft: "4px solid var(--primary)", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                                                    <h5 style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", fontWeight: "700" }}>{s.gymClass.name}</h5>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", color: "var(--muted-foreground)", marginBottom: "0.25rem" }}>
                                                        <Clock size={12} />
                                                        {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                    {s.trainer && (
                                                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", color: "var(--muted-foreground)" }}>
                                                            <User size={12} />
                                                            {s.trainer.name}
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
