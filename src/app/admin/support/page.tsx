"use client";

import { useState, useEffect } from "react";
import { createTicket, getGymTickets } from "@/app/actions/support";
import {
    MessageSquare,
    Send,
    Clock,
    CheckCircle2,
    AlertCircle,
    Plus,
    X
} from "lucide-react";

export default function AdminSupportPage() {
    const [tickets, setTickets] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const data = await getGymTickets();
            setTickets(data);
        } catch (error) {
            console.error("Failed to fetch tickets:", error);
        } finally {
            setIsFetching(false);
        }
    };

    const handleCreateTicket = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        const formData = new FormData(e.currentTarget);

        try {
            const result = await createTicket({
                subject: formData.get("subject") as string,
                message: formData.get("message") as string,
                priority: formData.get("priority") as any,
            });

            if (result.success) {
                setIsModalOpen(false);
                fetchTickets();
            }
        } catch (error) {
            alert("Failed to create ticket: " + (error as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'OPEN': return { color: '#ef4444', label: 'Open' };
            case 'IN_PROGRESS': return { color: '#f59e0b', label: 'In Progress' };
            case 'RESOLVED': return { color: '#10b981', label: 'Resolved' };
            default: return { color: '#64748b', label: status };
        }
    };

    return (
        <div style={{ padding: '2rem' }}>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1>Help & Support</h1>
                    <p style={{ color: 'var(--muted-foreground)' }}>Need help? Create an inquiry and our team will get back to you.</p>
                </div>
                <button
                    className="btn-premium"
                    onClick={() => setIsModalOpen(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Plus size={18} /> New Inquiry
                </button>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Created</th>
                            <th>Priority</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isFetching ? (
                            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted-foreground)' }}>Loading your tickets...</td></tr>
                        ) : tickets.length === 0 ? (
                            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted-foreground)' }}>You haven't created any inquiries yet.</td></tr>
                        ) : (
                            tickets.map((ticket) => (
                                <tr key={ticket.id}>
                                    <td style={{ fontWeight: 600 }}>{ticket.subject}</td>
                                    <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
                                            {ticket.priority}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 600, color: getStatusStyle(ticket.status).color }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor' }}></div>
                                            {getStatusStyle(ticket.status).label}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Support Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem', position: 'relative' }}>
                        <button
                            onClick={() => setIsModalOpen(false)}
                            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)' }}
                        >
                            <X size={20} />
                        </button>

                        <h2 style={{ marginBottom: '1.5rem' }}>Create New Inquiry</h2>

                        <form onSubmit={handleCreateTicket}>
                            <div className="form-group">
                                <label className="form-label">Subject</label>
                                <input name="subject" required className="form-input" placeholder="e.g. Billing Issue, Technical Bug" />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Priority</label>
                                <select name="priority" className="form-input" defaultValue="MEDIUM">
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="URGENT">Urgent</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Message</label>
                                <textarea name="message" required className="form-input" rows={5} placeholder="Explain your inquiry in detail..." style={{ resize: 'none' }} />
                            </div>

                            <button type="submit" className="btn-premium" style={{ width: '100%', marginTop: '1rem' }} disabled={isLoading}>
                                {isLoading ? "Submitting..." : "Submit Inquiry"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
