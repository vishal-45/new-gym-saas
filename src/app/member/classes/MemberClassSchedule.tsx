"use client";

import { useState, useTransition } from "react";
import { Calendar, Clock, User, Users, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { bookClass, cancelBooking } from "@/app/actions/classes";

const DAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_COLORS = [
    "",
    "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", // Mon
    "linear-gradient(135deg, #2563eb 0%, #1e40af 100%)", // Tue  
    "linear-gradient(135deg, #0891b2 0%, #0e7490 100%)", // Wed
    "linear-gradient(135deg, #059669 0%, #047857 100%)", // Thu
    "linear-gradient(135deg, #d97706 0%, #b45309 100%)", // Fri
    "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)", // Sat
    "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)", // Sun
];

export default function MemberClassSchedule({ initialSchedules }: { initialSchedules: any[] }) {
    const [schedules, setSchedules] = useState(initialSchedules);
    const [isPending, startTransition] = useTransition();
    const [loadingId, setLoadingId] = useState<string | null>(null);

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    };

    // Group by day
    const grouped: Record<number, any[]> = {};
    schedules.forEach((s) => {
        if (!grouped[s.dayOfWeek]) grouped[s.dayOfWeek] = [];
        grouped[s.dayOfWeek].push(s);
    });
    const sortedDays = Object.keys(grouped).map(Number).sort((a, b) => a - b);

    const handleBook = async (scheduleId: string) => {
        setLoadingId(scheduleId);
        const result = await bookClass(scheduleId);
        if (result.success) {
            setSchedules((prev) =>
                prev.map((s) =>
                    s.id === scheduleId
                        ? { ...s, bookings: [{ id: "local" }], _count: { bookings: s._count.bookings + 1 } }
                        : s
                )
            );
        } else {
            alert(result.error);
        }
        setLoadingId(null);
    };

    const handleCancel = async (scheduleId: string, bookingId: string) => {
        setLoadingId(scheduleId);
        const result = await cancelBooking(bookingId);
        if (result.success) {
            setSchedules((prev) =>
                prev.map((s) =>
                    s.id === scheduleId
                        ? { ...s, bookings: [], _count: { bookings: Math.max(0, s._count.bookings - 1) } }
                        : s
                )
            );
        } else {
            alert(result.error);
        }
        setLoadingId(null);
    };

    if (schedules.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
                <Calendar size={48} style={{ margin: '0 auto 1rem', color: 'var(--muted-foreground)', opacity: 0.4 }} />
                <p style={{ fontSize: '1.125rem', fontWeight: '600', color: 'var(--muted-foreground)' }}>No classes scheduled yet.</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginTop: '0.5rem' }}>Check back soon — your gym admin will add sessions here.</p>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {sortedDays.map((day) => (
                <div key={day}>
                    {/* Day Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: DAY_COLORS[day],
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: '800',
                            fontSize: '0.75rem',
                            flexShrink: 0
                        }}>
                            {DAYS[day].substring(0, 2).toUpperCase()}
                        </div>
                        <h2 style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--foreground)' }}>{DAYS[day]}</h2>
                        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                        <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: '600' }}>
                            {grouped[day].length} session{grouped[day].length > 1 ? "s" : ""}
                        </span>
                    </div>

                    {/* Session Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
                        {grouped[day].map((schedule: any) => {
                            const isBooked = schedule.bookings?.length > 0;
                            const isFull = schedule._count?.bookings >= schedule.gymClass?.capacity;
                            const bookingId = isBooked ? schedule.bookings[0]?.id : null;
                            const isLoading = loadingId === schedule.id;
                            const spotsLeft = schedule.gymClass?.capacity - (schedule._count?.bookings ?? 0);

                            return (
                                <div key={schedule.id} className="card" style={{
                                    padding: '1.5rem',
                                    border: isBooked ? '2px solid #22c55e' : '1px solid var(--border)',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    {/* Top accent bar */}
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: '4px',
                                        background: isBooked ? '#22c55e' : DAY_COLORS[day]
                                    }} />

                                    <div style={{ marginTop: '0.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                            <div>
                                                <h3 style={{ fontWeight: '800', fontSize: '1.1rem' }}>{schedule.gymClass?.name}</h3>
                                                {schedule.gymClass?.description && (
                                                    <p style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
                                                        {schedule.gymClass.description}
                                                    </p>
                                                )}
                                            </div>
                                            {isBooked && (
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.3rem',
                                                    background: '#dcfce7',
                                                    color: '#15803d',
                                                    padding: '0.25rem 0.6rem',
                                                    borderRadius: '999px',
                                                    fontSize: '0.7rem',
                                                    fontWeight: '800',
                                                    flexShrink: 0
                                                }}>
                                                    <CheckCircle2 size={12} /> Booked
                                                </div>
                                            )}
                                            {!isBooked && isFull && (
                                                <div style={{
                                                    background: '#fee2e2',
                                                    color: '#dc2626',
                                                    padding: '0.25rem 0.6rem',
                                                    borderRadius: '999px',
                                                    fontSize: '0.7rem',
                                                    fontWeight: '800',
                                                    flexShrink: 0
                                                }}>
                                                    FULL
                                                </div>
                                            )}
                                        </div>

                                        {/* Info row */}
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.25rem', fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginBottom: '1.25rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Clock size={13} />
                                                {formatTime(schedule.startTime)} – {formatTime(schedule.endTime)}
                                            </span>
                                            {schedule.trainer && (
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <User size={13} />
                                                    {schedule.trainer.name}
                                                </span>
                                            )}
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: isFull ? '#dc2626' : '#2563eb', fontWeight: '700' }}>
                                                <Users size={13} />
                                                {spotsLeft} spot{spotsLeft !== 1 ? "s" : ""} left
                                            </span>
                                        </div>

                                        {/* CTA */}
                                        {isBooked ? (
                                            <button
                                                onClick={() => handleCancel(schedule.id, bookingId)}
                                                disabled={isLoading}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.625rem',
                                                    border: '1.5px solid #ef4444',
                                                    background: 'white',
                                                    color: '#ef4444',
                                                    borderRadius: '0.625rem',
                                                    fontWeight: '700',
                                                    fontSize: '0.875rem',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '0.5rem',
                                                    transition: 'background 0.2s'
                                                }}
                                            >
                                                {isLoading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <XCircle size={16} />}
                                                {isLoading ? "Cancelling..." : "Cancel Booking"}
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleBook(schedule.id)}
                                                disabled={isLoading || isFull}
                                                style={{
                                                    width: '100%',
                                                    padding: '0.625rem',
                                                    border: 'none',
                                                    background: isFull ? '#e2e8f0' : DAY_COLORS[day],
                                                    color: isFull ? 'var(--muted-foreground)' : 'white',
                                                    borderRadius: '0.625rem',
                                                    fontWeight: '700',
                                                    fontSize: '0.875rem',
                                                    cursor: isFull ? 'not-allowed' : 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '0.5rem',
                                                    transition: 'opacity 0.2s',
                                                    opacity: isLoading ? 0.7 : 1
                                                }}
                                            >
                                                {isLoading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Calendar size={16} />}
                                                {isLoading ? "Booking..." : isFull ? "Class is Full" : "Reserve My Spot"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}
