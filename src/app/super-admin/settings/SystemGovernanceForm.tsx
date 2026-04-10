"use client";

import { useState } from "react";
import { updateGovernance, toggleMaintenanceMode } from "@/app/actions/global-settings";
import { Shield, RefreshCw, Save, UserPlus, Clock, Lock, Unlock } from "lucide-react";

export default function SystemGovernanceForm({ initialSettings }: { initialSettings: any }) {
    const [trialDays, setTrialDays] = useState(initialSettings?.trialDays ?? 14);
    const [allowSignup, setAllowSignup] = useState(initialSettings?.allowPublicSignup ?? true);
    const [maintenance, setMaintenance] = useState(initialSettings?.maintenanceMode ?? false);
    const [isSavingGovernance, setIsSavingGovernance] = useState(false);
    const [isTogglingMaintenance, setIsTogglingMaintenance] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSaveGovernance() {
        setIsSavingGovernance(true);
        setMessage("");
        try {
            await updateGovernance({ trialDays, allowPublicSignup: allowSignup });
            setMessage("Governance settings updated!");
        } catch (error) {
            setMessage("Failed to update governance.");
        } finally {
            setIsSavingGovernance(false);
        }
    }

    async function handleToggleMaintenance() {
        if (!confirm(`Are you sure you want to ${maintenance ? 'DISABLE' : 'ENABLE'} Maintenance Mode? ${!maintenance ? 'All normal users will be locked out!' : ''}`)) return;

        setIsTogglingMaintenance(true);
        try {
            const nextVal = !maintenance;
            await toggleMaintenanceMode(nextVal);
            setMaintenance(nextVal);
            setMessage(`Maintenance mode ${nextVal ? 'ENABLED' : 'DISABLED'}`);
        } catch (error) {
            setMessage("Failed to toggle maintenance mode.");
        } finally {
            setIsTogglingMaintenance(false);
        }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Maintenance Mode Card */}
            <div className="card" style={{
                border: maintenance ? '1px solid #dc2626' : '1px solid #fee2e2',
                background: maintenance ? '#fff1f2' : '#fff5f5'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{
                        padding: '0.6rem',
                        borderRadius: '0.75rem',
                        background: maintenance ? '#dc2626' : '#fee2e2',
                        color: maintenance ? 'white' : '#dc2626'
                    }}>
                        <Shield size={20} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#991b1b' }}>Maintenance Mode</h3>
                        <span style={{ fontSize: '0.75rem', color: maintenance ? '#dc2626' : '#991b1b', fontWeight: 700 }}>
                            {maintenance ? 'SYSTEM CURRENTLY LOCKED' : 'SYSTEM IS LIVE'}
                        </span>
                    </div>
                </div>
                <p style={{ fontSize: '0.875rem', color: '#991b1b', opacity: 0.8, marginBottom: '1.5rem' }}>
                    Turning this on will block access for all users except Super Admins. Useful for database migrations or emergency fixes.
                </p>
                <button
                    onClick={handleToggleMaintenance}
                    disabled={isTogglingMaintenance || isSavingGovernance}
                    className="btn-premium"
                    style={{
                        width: '100%',
                        background: maintenance ? 'var(--success)' : '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                    }}
                >
                    {maintenance ? <Unlock size={18} /> : <Lock size={18} />}
                    {isTogglingMaintenance ? "Processing..." : maintenance ? "Set System Live" : "Enable Lockdown"}
                </button>
            </div>

            {/* Trial & Signup Governance */}
            <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                        <UserPlus size={20} />
                    </div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Growth & Governance</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={14} /> Default Trial Days
                        </label>
                        <input
                            type="number"
                            className="form-input"
                            value={isNaN(trialDays) ? "" : trialDays}
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setTrialDays(isNaN(val) ? 0 : val);
                            }}
                            min="0"
                            max="365"
                        />
                        <p style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
                            All new gym registrations will start with this trial duration.
                        </p>
                    </div>

                    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Public Signups</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Allow new gyms to register on the platform.</div>
                        </div>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={allowSignup}
                                onChange={(e) => setAllowSignup(e.target.checked)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>

                    {message && (
                        <div style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 500 }}>
                            {message}
                        </div>
                    )}

                    <button
                        onClick={handleSaveGovernance}
                        disabled={isSavingGovernance || isTogglingMaintenance}
                        className="btn-secondary"
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    >
                        {isSavingGovernance ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                        {isSavingGovernance ? "Saving..." : "Save Governance Settings"}
                    </button>
                </div>
            </div>
        </div>
    );
}
