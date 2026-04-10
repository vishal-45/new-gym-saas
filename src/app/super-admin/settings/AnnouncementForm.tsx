"use client";

import { useState } from "react";
import { updateAnnouncement } from "@/app/actions/global-settings";
import { Megaphone, Save, RefreshCw, XCircle, CheckCircle2 } from "lucide-react";

export default function AnnouncementForm({ initialSettings }: { initialSettings: any }) {
    const [show, setShow] = useState(initialSettings?.showAnnouncement ?? false);
    const [title, setTitle] = useState(initialSettings?.announcementTitle || "");
    const [message, setMessage] = useState(initialSettings?.announcementMessage || "");
    const [type, setType] = useState(initialSettings?.announcementType || "INFO");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

    async function handleSave() {
        setLoading(true);
        setStatus("");
        try {
            await updateAnnouncement({
                title: title || null,
                message: message || null,
                type,
                show
            });
            setStatus("Announcement updated for all users!");
        } catch (error) {
            setStatus("Failed to update announcement.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: '#f8fafc', color: 'var(--primary)' }}>
                        <Megaphone size={20} />
                    </div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Global Announcement Banner</h3>
                </div>
                <label className="switch">
                    <input
                        type="checkbox"
                        checked={show}
                        onChange={(e) => setShow(e.target.checked)}
                    />
                    <span className="slider round"></span>
                </label>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', opacity: show ? 1 : 0.6 }}>
                <div>
                    <label className="form-label text-xs uppercase tracking-wider font-bold mb-1 block">Banner Title</label>
                    <input
                        className="form-input"
                        placeholder="e.g. System Update Scheduled"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={!show || loading}
                    />
                </div>

                <div>
                    <label className="form-label text-xs uppercase tracking-wider font-bold mb-1 block">Description</label>
                    <textarea
                        className="form-input"
                        placeholder="Detailed message for all users..."
                        style={{ minHeight: '80px', resize: 'vertical' }}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        disabled={!show || loading}
                    />
                </div>

                <div>
                    <label className="form-label text-xs uppercase tracking-wider font-bold mb-1 block">Alert Type</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                        {['INFO', 'WARNING', 'SUCCESS'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setType(t)}
                                disabled={!show || loading}
                                type="button"
                                style={{
                                    padding: '0.5rem',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    border: type === t ? '2px solid var(--primary)' : '1px solid var(--border)',
                                    background: type === t ? 'var(--primary-glow)' : 'white',
                                    color: type === t ? 'var(--primary)' : 'var(--muted-foreground)',
                                    cursor: 'pointer'
                                }}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '0.75rem', background: '#f8fafc', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginBottom: '0.5rem', fontWeight: 600 }}>PREVIEW</div>
                    <div style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '0.5rem',
                        background: type === 'INFO' ? '#eff6ff' : type === 'WARNING' ? '#fffbeb' : '#f0fdf4',
                        color: type === 'INFO' ? '#1e40af' : type === 'WARNING' ? '#92400e' : '#166534',
                        border: `1px solid ${type === 'INFO' ? '#bfdbfe' : type === 'WARNING' ? '#fde68a' : '#bbf7d0'}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}>
                        <Megaphone size={16} />
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '0.8125rem' }}>{title || "Default Title"}</div>
                            <div style={{ fontSize: '0.75rem' }}>{message || "Default announcement message..."}</div>
                        </div>
                    </div>
                </div>

                {status && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 500 }}>
                        <CheckCircle2 size={16} /> {status}
                    </div>
                )}

                <button
                    onClick={handleSave}
                    disabled={loading || !show}
                    className="btn-premium"
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                    {loading ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
                    Broadcast to All Users
                </button>
            </div>
        </div>
    );
}
