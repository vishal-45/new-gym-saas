"use client";

import { useState } from "react";
import { Plus, Users, Clock, Calendar as CalendarIcon, User, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import CreateClassModal from "./CreateClassModal";
import ScheduleClassModal from "./ScheduleClassModal";
import { deleteGymClass, deleteClassSchedule } from "@/app/actions/classes";

export default function ClassList({ initialClasses }: { initialClasses: any[] }) {
    const [classes, setClasses] = useState(initialClasses);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

    // Confirm dialog state
    const [confirmDelete, setConfirmDelete] = useState<{ type: "class" | "slot"; id: string; name: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const formatTime = (date: string) =>
        new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

    const getDayName = (day: number) => {
        const days = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        return days[day];
    };

    const handleDeleteClass = async () => {
        if (!confirmDelete) return;
        setDeleting(true);
        const result = await deleteGymClass(confirmDelete.id);
        setDeleting(false);
        if (result.success) {
            setClasses(prev => prev.filter(c => c.id !== confirmDelete.id));
            setConfirmDelete(null);
        } else {
            alert(result.error);
        }
    };

    const handleDeleteSlot = async () => {
        if (!confirmDelete) return;
        setDeleting(true);
        const result = await deleteClassSchedule(confirmDelete.id);
        setDeleting(false);
        if (result.success) {
            setClasses(prev => prev.map(c => ({
                ...c,
                schedules: c.schedules.filter((s: any) => s.id !== confirmDelete.id)
            })));
            setConfirmDelete(null);
        } else {
            alert(result.error);
        }
    };

    const handleConfirmDelete = () => {
        if (confirmDelete?.type === "class") handleDeleteClass();
        else handleDeleteSlot();
    };

    if (classes.length === 0) {
        return (
            <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                    <button onClick={() => setShowCreateModal(true)} className="btn-premium"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={20} /> Create New Class
                    </button>
                </div>
                <div style={{ textAlign: 'center', padding: '5rem 2rem', background: '#f8fafc', borderRadius: '1.5rem', border: '1px dashed var(--border)' }}>
                    <CalendarIcon size={48} style={{ margin: '0 auto 1rem', color: 'var(--muted-foreground)', opacity: 0.35 }} />
                    <p style={{ fontWeight: '700', fontSize: '1.125rem', color: 'var(--foreground)' }}>No classes yet</p>
                    <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', marginTop: '0.5rem' }}>Create your first class category to get started.</p>
                </div>
                {showCreateModal && (
                    <CreateClassModal onClose={() => setShowCreateModal(false)} onSuccess={() => window.location.reload()} />
                )}
            </div>
        );
    }

    return (
        <div style={{ paddingBottom: '2rem' }}>
            {/* Top bar */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
                <button onClick={() => setShowCreateModal(true)} className="btn-premium"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={20} /> Create New Class
                </button>
            </div>

            {/* Class Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(370px, 1fr))', gap: '1.5rem' }}>
                {classes.map((cls) => (
                    <div key={cls.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                        {/* Class Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{cls.name}</h3>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
                                    {cls.description || "No description provided."}
                                </p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, marginLeft: '0.75rem' }}>
                                <div style={{ background: '#eff6ff', color: '#1d4ed8', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '700' }}>
                                    Cap: {cls.capacity}
                                </div>
                                {/* Delete class button */}
                                <button
                                    onClick={() => setConfirmDelete({ type: "class", id: cls.id, name: cls.name })}
                                    title="Delete this class"
                                    style={{
                                        width: '32px', height: '32px', borderRadius: '8px',
                                        background: '#fef2f2', border: '1px solid #fecaca',
                                        color: '#dc2626', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        transition: 'background 0.15s'
                                    }}
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>

                        {/* Schedule Section */}
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.875rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Schedule Slots ({cls.schedules.length})
                                </span>
                                <button
                                    onClick={() => { setSelectedClassId(cls.id); setShowScheduleModal(true); }}
                                    style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                >
                                    <Plus size={14} /> Add Slot
                                </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                                {cls.schedules.length === 0 ? (
                                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '0.75rem', textAlign: 'center', border: '1px dashed var(--border)' }}>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>No slots yet. Click "+ Add Slot" to schedule sessions.</p>
                                    </div>
                                ) : (
                                    cls.schedules.map((schedule: any) => (
                                        <div key={schedule.id} style={{
                                            padding: '0.875rem 1rem',
                                            background: '#f8fafc',
                                            borderRadius: '0.875rem',
                                            border: '1px solid var(--border)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '0.5rem'
                                        }}>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                {/* Day + booking count */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                                                    <span style={{ fontWeight: '700', fontSize: '0.875rem' }}>
                                                        {getDayName(schedule.dayOfWeek)}
                                                    </span>
                                                    <span style={{
                                                        display: 'flex', alignItems: 'center', gap: '0.3rem',
                                                        fontSize: '0.7rem', color: '#059669', background: '#dcfce7',
                                                        padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: '700'
                                                    }}>
                                                        <Users size={11} />
                                                        {schedule._count?.bookings ?? 0} / {cls.capacity}
                                                    </span>
                                                </div>
                                                {/* Time + trainer */}
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Clock size={12} />
                                                        {formatTime(schedule.startTime)} – {formatTime(schedule.endTime)}
                                                    </span>
                                                    {schedule.trainer ? (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontWeight: '600' }}>
                                                            <User size={12} />
                                                            {schedule.trainer.name}
                                                        </span>
                                                    ) : (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#94a3b8' }}>
                                                            <User size={12} />
                                                            Unassigned
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Delete slot button */}
                                            <button
                                                onClick={() => setConfirmDelete({
                                                    type: "slot",
                                                    id: schedule.id,
                                                    name: `${getDayName(schedule.dayOfWeek)} ${formatTime(schedule.startTime)}`
                                                })}
                                                title="Delete this slot"
                                                style={{
                                                    width: '28px', height: '28px', borderRadius: '6px',
                                                    background: '#fff1f2', border: '1px solid #fecdd3',
                                                    color: '#e11d48', cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    flexShrink: 0, transition: 'background 0.15s'
                                                }}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modals */}
            {showCreateModal && (
                <CreateClassModal onClose={() => setShowCreateModal(false)} onSuccess={() => window.location.reload()} />
            )}
            {showScheduleModal && selectedClassId && (
                <ScheduleClassModal classId={selectedClassId} onClose={() => setShowScheduleModal(false)} onSuccess={() => window.location.reload()} />
            )}

            {/* ── Confirm Delete Dialog ───────────────────── */}
            {confirmDelete && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.55)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    zIndex: 2000, backdropFilter: 'blur(4px)'
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '2rem', textAlign: 'center' }}>
                        {/* Warning icon */}
                        <div style={{
                            width: '56px', height: '56px', borderRadius: '50%',
                            background: '#fef2f2', border: '2px solid #fecaca',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 1.25rem', color: '#dc2626'
                        }}>
                            <AlertTriangle size={26} />
                        </div>

                        <h3 style={{ fontSize: '1.125rem', fontWeight: '800', marginBottom: '0.5rem' }}>
                            Delete {confirmDelete.type === "class" ? "Class" : "Slot"}?
                        </h3>
                        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', lineHeight: '1.6' }}>
                            You are about to permanently delete <strong>"{confirmDelete.name}"</strong>.
                            {confirmDelete.type === "class"
                                ? " All schedule slots and member bookings for this class will also be removed."
                                : " All member bookings for this slot will also be removed."
                            }
                        </p>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.75rem' }}>
                            <button
                                onClick={() => setConfirmDelete(null)}
                                className="btn-secondary"
                                disabled={deleting}
                                style={{ flex: 1 }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                style={{
                                    flex: 1, padding: '0.625rem',
                                    background: '#dc2626', color: 'white',
                                    border: 'none', borderRadius: '0.625rem',
                                    fontWeight: '700', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                    opacity: deleting ? 0.7 : 1
                                }}
                            >
                                {deleting ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Deleting...</> : <><Trash2 size={16} /> Yes, Delete</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
