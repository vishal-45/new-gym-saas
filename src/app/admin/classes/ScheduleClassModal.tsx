"use client";

import { useState, useEffect } from "react";
import { X, Save, Clock, User, Loader2 } from "lucide-react";
import { createClassSchedule, getTrainers } from "@/app/actions/classes";

const DAYS = [
    { value: 1, label: "Monday" },
    { value: 2, label: "Tuesday" },
    { value: 3, label: "Wednesday" },
    { value: 4, label: "Thursday" },
    { value: 5, label: "Friday" },
    { value: 6, label: "Saturday" },
    { value: 7, label: "Sunday" },
];

export default function ScheduleClassModal({
    classId,
    onClose,
    onSuccess
}: {
    classId: string;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [loading, setLoading] = useState(false);
    const [trainers, setTrainers] = useState<any[]>([]);
    const [loadingTrainers, setLoadingTrainers] = useState(true);

    const [dayOfWeek, setDayOfWeek] = useState("1");
    const [startTime, setStartTime] = useState("06:00");
    const [endTime, setEndTime] = useState("07:00");
    const [trainerId, setTrainerId] = useState("");

    // Fetch trainers when modal opens
    useEffect(() => {
        getTrainers().then((data) => {
            setTrainers(data);
            setLoadingTrainers(false);
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const baseDate = "2000-01-01";
        const startDateTime = new Date(`${baseDate}T${startTime}:00`).toISOString();
        const endDateTime = new Date(`${baseDate}T${endTime}:00`).toISOString();

        const formData = new FormData();
        formData.append("classId", classId);
        formData.append("dayOfWeek", dayOfWeek);
        formData.append("startTime", startDateTime);
        formData.append("endTime", endDateTime);
        if (trainerId) formData.append("trainerId", trainerId);

        const result = await createClassSchedule(formData);
        setLoading(false);

        if (result.success) {
            onSuccess();
            onClose();
        } else {
            alert(result.error);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)'
        }}>
            <div className="card" style={{ width: '100%', maxWidth: '500px', padding: 0, overflow: 'hidden' }}>

                {/* ── Header ─────────────────────────────── */}
                <div style={{
                    padding: '1.5rem',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
                    color: 'white'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            width: '32px', height: '32px', borderRadius: '8px',
                            background: 'rgba(255,255,255,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Clock size={18} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Add Schedule Slot</h2>
                            <p style={{ fontSize: '0.75rem', opacity: 0.8 }}>Set day, time and optionally assign a trainer</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', color: 'white', borderRadius: '8px', padding: '0.375rem' }}>
                        <X size={20} />
                    </button>
                </div>

                {/* ── Form ───────────────────────────────── */}
                <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    {/* Day of Week */}
                    <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Day of Week</label>
                        <select
                            className="form-input"
                            value={dayOfWeek}
                            onChange={e => setDayOfWeek(e.target.value)}
                            required
                        >
                            {DAYS.map(d => (
                                <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Time Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Start Time</label>
                            <input
                                type="time"
                                className="form-input"
                                value={startTime}
                                onChange={e => setStartTime(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">End Time</label>
                            <input
                                type="time"
                                className="form-input"
                                value={endTime}
                                onChange={e => setEndTime(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Trainer Dropdown ── Optional */}
                    <div className="form-group" style={{ margin: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label className="form-label" style={{ margin: 0 }}>Assign Trainer</label>
                            <span style={{
                                fontSize: '0.7rem', fontWeight: '700',
                                color: '#2563eb', background: '#eff6ff',
                                padding: '0.15rem 0.5rem', borderRadius: '999px'
                            }}>
                                Optional
                            </span>
                        </div>

                        {loadingTrainers ? (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                padding: '0.75rem 1rem', background: '#f8fafc',
                                borderRadius: '0.625rem', border: '1px solid var(--border)',
                                color: 'var(--muted-foreground)', fontSize: '0.875rem'
                            }}>
                                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                Loading trainers...
                            </div>
                        ) : (
                            <select
                                className="form-input"
                                value={trainerId}
                                onChange={e => setTrainerId(e.target.value)}
                            >
                                <option value="">— No trainer (unassigned) —</option>
                                {trainers.length === 0 ? (
                                    <option disabled>No trainers found in this gym</option>
                                ) : (
                                    trainers.map((t: any) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name} {t.email ? `(${t.email})` : ""}
                                        </option>
                                    ))
                                )}
                            </select>
                        )}

                        {/* Info hint */}
                        <div style={{
                            marginTop: '0.625rem',
                            padding: '0.625rem 0.875rem',
                            background: '#f0f9ff',
                            border: '1px solid #bae6fd',
                            borderRadius: '0.625rem',
                            fontSize: '0.75rem',
                            color: '#0369a1',
                            lineHeight: '1.5'
                        }}>
                            <strong>ℹ️ Note:</strong> The class will be visible and bookable by <em>all</em> members regardless of trainer assignment.
                            Assigning a trainer gives them access to the attendance roster for this specific slot.
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem' }}>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            style={{ flex: 1 }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-premium"
                            disabled={loading}
                            style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                        >
                            {loading
                                ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</>
                                : <><Save size={16} /> Add Schedule Slot</>
                            }
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
