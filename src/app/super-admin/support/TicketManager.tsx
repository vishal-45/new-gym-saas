"use client";

import { useState } from "react";
import { updateTicketStatus } from "@/app/actions/support";
import {
    Clock,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    MoreVertical,
    MessageSquare,
    ChevronDown,
    ChevronUp
} from "lucide-react";

export default function TicketManager({ tickets: initialTickets }: { tickets: any[] }) {
    const [tickets, setTickets] = useState(initialTickets);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'OPEN': return { color: '#ef4444', bg: '#fee2e2', label: 'Open' };
            case 'IN_PROGRESS': return { color: '#f59e0b', bg: '#fef3c7', label: 'In Progress' };
            case 'RESOLVED': return { color: '#10b981', bg: '#dcfce7', label: 'Resolved' };
            default: return { color: '#64748b', bg: '#f1f5f9', label: status };
        }
    };

    const getPriorityStyle = (priority: string) => {
        switch (priority) {
            case 'URGENT': return { color: '#ef4444', icon: AlertCircle };
            case 'HIGH': return { color: '#f97316', icon: AlertTriangle };
            case 'MEDIUM': return { color: '#2563eb', icon: AlertCircle };
            default: return { color: '#10b981', icon: CheckCircle2 };
        }
    };

    const handleUpdateStatus = async (id: string, status: string, notes: string) => {
        setUpdatingId(id);
        try {
            const result = await updateTicketStatus(id, status, notes);
            if (result.success) {
                setTickets(prev => prev.map(t => t.id === id ? { ...t, status, adminNotes: notes } : t));
                setExpandedId(null);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setUpdatingId(null);
        }
    };

    if (tickets.length === 0) {
        return (
            <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                <MessageSquare size={48} style={{ color: 'var(--muted-foreground)', marginBottom: '1rem', opacity: 0.5 }} />
                <h3>No support tickets yet.</h3>
                <p style={{ color: 'var(--muted-foreground)' }}>Active inquiries from gym owners will appear here.</p>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {tickets.map((ticket) => {
                const statusStyle = getStatusStyle(ticket.status);
                const PriorityIcon = getPriorityStyle(ticket.priority).icon;
                const isExpanded = expandedId === ticket.id;

                return (
                    <div key={ticket.id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
                        <div
                            style={{
                                padding: '1.25rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                cursor: 'pointer'
                            }}
                            onClick={() => setExpandedId(isExpanded ? null : ticket.id)}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                <div style={{
                                    padding: '0.5rem',
                                    borderRadius: '0.5rem',
                                    backgroundColor: `${getPriorityStyle(ticket.priority).color}15`,
                                    color: getPriorityStyle(ticket.priority).color
                                }}>
                                    <PriorityIcon size={20} />
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{ticket.subject}</h4>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                                        <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>{ticket.gym.name}</span>
                                        <span>•</span>
                                        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                <span style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '999px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    backgroundColor: statusStyle.bg,
                                    color: statusStyle.color
                                }}>
                                    {statusStyle.label}
                                </span>
                                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </div>
                        </div>

                        {isExpanded && (
                            <div style={{ padding: '1.25rem', borderTop: '1px solid var(--border)', backgroundColor: '#f8fafc' }}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <h5 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--muted-foreground)' }}>MESSAGE</h5>
                                    <p style={{ fontSize: '0.9375rem', lineHeight: 1.6 }}>{ticket.message}</p>
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <h5 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--muted-foreground)' }}>CREATOR</h5>
                                    <p style={{ fontSize: '0.875rem' }}>{ticket.creator.name} ({ticket.creator.email})</p>
                                </div>

                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                                    <h5 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem' }}>Admin Response</h5>
                                    <textarea
                                        className="form-input"
                                        placeholder="Add notes or resolution details here..."
                                        style={{ width: '100%', marginBottom: '1rem', minHeight: '100px', fontSize: '0.875rem' }}
                                        defaultValue={ticket.adminNotes || ""}
                                        onBlur={(e) => ticket.adminNotes = e.target.value}
                                    />
                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                        <button
                                            className="btn-premium"
                                            disabled={updatingId === ticket.id}
                                            onClick={() => handleUpdateStatus(ticket.id, 'RESOLVED', ticket.adminNotes || "")}
                                        >
                                            Mark as Resolved
                                        </button>
                                        <button
                                            className="btn-secondary"
                                            disabled={updatingId === ticket.id}
                                            onClick={() => handleUpdateStatus(ticket.id, 'IN_PROGRESS', ticket.adminNotes || "")}
                                        >
                                            Set In Progress
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
