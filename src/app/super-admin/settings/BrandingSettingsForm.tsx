"use client";

import { useState } from "react";
import { updateBranding } from "@/app/actions/global-settings";
import { Save, RefreshCw, Palette, Globe, Mail } from "lucide-react";

export default function BrandingSettingsForm({ initialSettings }: { initialSettings: any }) {
    const [name, setName] = useState(initialSettings?.platformName ?? "");
    const [color, setColor] = useState(initialSettings?.primaryColor ?? "#2563eb");
    const [email, setEmail] = useState(initialSettings?.supportEmail ?? "");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const result = await updateBranding({
                platformName: name,
                primaryColor: color,
                supportEmail: email
            });
            if (result.success) {
                setMessage("Branding updated successfully!");
            }
        } catch (error) {
            setMessage("Failed to update branding.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                    <Palette size={20} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Platform Branding</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Globe size={14} /> Platform Name
                    </label>
                    <input
                        type="text"
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. GymFlow Pro"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Palette size={14} /> Brand Primary Color
                    </label>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <input
                            type="color"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            style={{ width: '50px', height: '40px', padding: '2px', borderRadius: '0.5rem', border: '1px solid var(--border)', cursor: 'pointer' }}
                        />
                        <input
                            type="text"
                            className="form-input"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            style={{ flex: 1, fontFamily: 'monospace' }}
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Mail size={14} /> Global Support Email
                    </label>
                    <input
                        type="email"
                        className="form-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="support@yourplatform.com"
                        required
                    />
                </div>

                {message && (
                    <div style={{
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        fontSize: '0.875rem',
                        background: message.includes('failed') ? '#fef2f2' : '#f0fdf4',
                        color: message.includes('failed') ? '#991b1b' : '#166534',
                        border: `1px solid ${message.includes('failed') ? '#fee2e2' : '#dcfce7'}`,
                        fontWeight: 500
                    }}>
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    className="btn-premium"
                    disabled={loading}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}
                >
                    {loading ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
                    {loading ? "Saving..." : "Save Branding Changes"}
                </button>
            </div>
        </form>
    );
}
