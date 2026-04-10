"use client";

import { useState } from "react";
import {
    Calendar, Clock, Users, ChevronDown, ChevronUp,
    CheckCircle2, XCircle, MinusCircle, ClipboardCheck,
    User, Phone, Mail
} from "lucide-react";
import { markAttendance } from "@/app/actions/classes";

const DAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const STATUS_CONFIG = {
    BOOKED: { label: "Not Marked", color: "#6b7280", bg: "#f3f4f6", icon: MinusCircle },
    ATTENDED: { label: "Attended", color: "#16a34a", bg: "#dcfce7", icon: CheckCircle2 },
    NO_SHOW: { label: "No Show", color: "#dc2626", bg: "#fee2e2", icon: XCircle },
};

export default function TrainerClassRoster({ initialClasses }: { initialClasses: any[] }) {
    const [classes, setClasses] = useState(initialClasses);
    const [expandedId, setExpandedId] = useState<string | null>(
        initialClasses.length === 1 ? initialClasses[0].id : null
    );
    const [loadingBookingId, setLoadingBookingId] = useState<string | null>(null);

    const formatTime = (d: string) =>
        new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

    const handleMark = async (scheduleId: string, bookingId: string, status: "ATTENDED" | "NO_SHOW" | "BOOKED") => {
        setLoadingBookingId(bookingId);
        const result = await markAttendance(bookingId, status);
        if (result.success) {
            setClasses(prev =>
                prev.map(cls =>
                    cls.id === scheduleId
                        ? {
                            ...cls,
                            bookings: cls.bookings.map((b: any) =>
                                b.id === bookingId ? { ...b, status, attendanceMarked: status !== "BOOKED" } : b
                            )
                        }
                        : cls
                )
            );
        } else {
            alert(result.error);
        }
        setLoadingBookingId(null);
    };

    if (classes.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
                <ClipboardCheck size={52} style={{ margin: '0 auto 1.25rem', color: 'var(--muted-foreground)', opacity: 0.35 }} />
                <p style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--foreground)' }}>No classes assigned yet</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginTop: '0.5rem' }}>
                    Ask your gym admin to assign you as a trainer to a scheduled class.
                </p>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {classes.map((cls: any) => {
                const isOpen = expandedId === cls.id;
                const total = cls.bookings.length;
                const attended = cls.bookings.filter((b: any) => b.status === "ATTENDED").length;
                const noShow = cls.bookings.filter((b: any) => b.status === "NO_SHOW").length;
                const pending = total - attended - noShow;

                return (
                    <div key={cls.id} className="card" style={{
                        padding: 0,
                        overflow: 'hidden',
                        border: isOpen ? '2px solid #6366f1' : '1px solid var(--border)',
                        transition: 'border-color 0.2s'
                    }}>
                        {/* Class Header — click to expand */}
                        <button
                            onClick={() => setExpandedId(isOpen ? null : cls.id)}
                            style={{
                                width: '100%',
                                background: isOpen
                                    ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                                    : 'white',
                                border: 'none',
                                padding: '1.25rem 1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                cursor: 'pointer',
                                color: isOpen ? 'white' : 'var(--foreground)',
                                transition: 'background 0.2s, color 0.2s'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                {/* Day badge */}
                                <div style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '10px',
                                    background: isOpen ? 'rgba(255,255,255,0.2)' : '#ede9fe',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: isOpen ? 'white' : '#6366f1',
                                    fontSize: '0.6rem',
                                    fontWeight: '900',
                                    lineHeight: 1.2,
                                    flexShrink: 0
                                }}>
                                    {DAYS[cls.dayOfWeek]?.substring(0, 3).toUpperCase()}
                                </div>

                                <div style={{ textAlign: 'left' }}>
                                    <div style={{ fontWeight: '800', fontSize: '1.05rem' }}>
                                        {cls.gymClass?.name}
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        fontSize: '0.8125rem',
                                        opacity: isOpen ? 0.85 : 1,
                                        color: isOpen ? 'white' : 'var(--muted-foreground)',
                                        marginTop: '0.2rem'
                                    }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                            <Clock size={13} />
                                            {formatTime(cls.startTime)} – {formatTime(cls.endTime)}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                            <Users size={13} />
                                            {total} booked
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Stats pills */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                {total > 0 && (
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <span style={{
                                            background: isOpen ? 'rgba(255,255,255,0.25)' : '#dcfce7',
                                            color: isOpen ? 'white' : '#16a34a',
                                            padding: '0.2rem 0.6rem',
                                            borderRadius: '999px',
                                            fontSize: '0.7rem',
                                            fontWeight: '800'
                                        }}>✓ {attended}</span>
                                        {noShow > 0 && (
                                            <span style={{
                                                background: isOpen ? 'rgba(255,255,255,0.25)' : '#fee2e2',
                                                color: isOpen ? 'white' : '#dc2626',
                                                padding: '0.2rem 0.6rem',
                                                borderRadius: '999px',
                                                fontSize: '0.7rem',
                                                fontWeight: '800'
                                            }}>✗ {noShow}</span>
                                        )}
                                        {pending > 0 && (
                                            <span style={{
                                                background: isOpen ? 'rgba(255,255,255,0.25)' : '#f3f4f6',
                                                color: isOpen ? 'white' : '#6b7280',
                                                padding: '0.2rem 0.6rem',
                                                borderRadius: '999px',
                                                fontSize: '0.7rem',
                                                fontWeight: '800'
                                            }}>– {pending}</span>
                                        )}
                                    </div>
                                )}
                                {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </div>
                        </button>

                        {/* Roster Table */}
                        {isOpen && (
                            <div style={{ padding: '1.5rem' }}>
                                {/* Progress bar */}
                                {total > 0 && (
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', color: 'var(--muted-foreground)', marginBottom: '0.5rem' }}>
                                            <span>Attendance Progress</span>
                                            <span>{attended + noShow} / {total} marked</span>
                                        </div>
                                        <div style={{ height: '8px', background: '#f3f4f6', borderRadius: '999px', overflow: 'hidden', display: 'flex' }}>
                                            <div style={{ width: `${(attended / total) * 100}%`, background: '#22c55e', transition: 'width 0.4s' }} />
                                            <div style={{ width: `${(noShow / total) * 100}%`, background: '#ef4444', transition: 'width 0.4s' }} />
                                        </div>
                                    </div>
                                )}

                                {cls.bookings.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', background: '#f8fafc', borderRadius: '1rem', border: '1px dashed var(--border)' }}>
                                        <Users size={28} style={{ margin: '0 auto 0.75rem', color: 'var(--muted-foreground)', opacity: 0.4 }} />
                                        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', fontWeight: '600' }}>No members have booked this session yet.</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        {cls.bookings.map((booking: any) => {
                                            const statusCfg = STATUS_CONFIG[booking.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.BOOKED;
                                            const StatusIcon = statusCfg.icon;
                                            const isLoading = loadingBookingId === booking.id;

                                            return (
                                                <div key={booking.id} style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    padding: '1rem 1.25rem',
                                                    background: '#f8fafc',
                                                    borderRadius: '0.875rem',
                                                    border: `1px solid ${statusCfg.bg === '#f3f4f6' ? 'var(--border)' : statusCfg.bg}`,
                                                    transition: 'background 0.2s',
                                                    gap: '1rem',
                                                    flexWrap: 'wrap'
                                                }}>
                                                    {/* Member Info */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', flex: 1, minWidth: '180px' }}>
                                                        <div style={{
                                                            width: '40px',
                                                            height: '40px',
                                                            borderRadius: '50%',
                                                            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: 'white',
                                                            fontWeight: '800',
                                                            fontSize: '1rem',
                                                            flexShrink: 0
                                                        }}>
                                                            {booking.member?.name?.[0]?.toUpperCase() || "?"}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: '700', fontSize: '0.9375rem' }}>{booking.member?.name}</div>
                                                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                                                                {booking.member?.email && (
                                                                    <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                                        <Mail size={11} /> {booking.member.email}
                                                                    </span>
                                                                )}
                                                                {booking.member?.phone && (
                                                                    <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                                        <Phone size={11} /> {booking.member.phone}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Current Status + Actions */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0 }}>
                                                        {/* Status badge */}
                                                        <div style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.35rem',
                                                            background: statusCfg.bg,
                                                            color: statusCfg.color,
                                                            padding: '0.3rem 0.7rem',
                                                            borderRadius: '999px',
                                                            fontSize: '0.7rem',
                                                            fontWeight: '800',
                                                            minWidth: '96px',
                                                            justifyContent: 'center'
                                                        }}>
                                                            <StatusIcon size={12} />
                                                            {statusCfg.label}
                                                        </div>

                                                        {/* Action buttons */}
                                                        <button
                                                            title="Mark as Attended"
                                                            disabled={isLoading || booking.status === "ATTENDED"}
                                                            onClick={() => handleMark(cls.id, booking.id, "ATTENDED")}
                                                            style={{
                                                                width: '34px',
                                                                height: '34px',
                                                                borderRadius: '8px',
                                                                border: 'none',
                                                                background: booking.status === "ATTENDED" ? '#dcfce7' : '#f0fdf4',
                                                                color: '#16a34a',
                                                                cursor: booking.status === "ATTENDED" ? 'default' : 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                opacity: isLoading ? 0.5 : 1,
                                                                transition: 'background 0.15s'
                                                            }}
                                                        >
                                                            <CheckCircle2 size={18} />
                                                        </button>
                                                        <button
                                                            title="Mark as No-Show"
                                                            disabled={isLoading || booking.status === "NO_SHOW"}
                                                            onClick={() => handleMark(cls.id, booking.id, "NO_SHOW")}
                                                            style={{
                                                                width: '34px',
                                                                height: '34px',
                                                                borderRadius: '8px',
                                                                border: 'none',
                                                                background: booking.status === "NO_SHOW" ? '#fee2e2' : '#fef2f2',
                                                                color: '#dc2626',
                                                                cursor: booking.status === "NO_SHOW" ? 'default' : 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                opacity: isLoading ? 0.5 : 1,
                                                                transition: 'background 0.15s'
                                                            }}
                                                        >
                                                            <XCircle size={18} />
                                                        </button>
                                                        <button
                                                            title="Reset to Not Marked"
                                                            disabled={isLoading || booking.status === "BOOKED"}
                                                            onClick={() => handleMark(cls.id, booking.id, "BOOKED")}
                                                            style={{
                                                                width: '34px',
                                                                height: '34px',
                                                                borderRadius: '8px',
                                                                border: 'none',
                                                                background: '#f3f4f6',
                                                                color: '#6b7280',
                                                                cursor: booking.status === "BOOKED" ? 'default' : 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                opacity: isLoading ? 0.5 : 1,
                                                                transition: 'background 0.15s'
                                                            }}
                                                        >
                                                            <MinusCircle size={18} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
