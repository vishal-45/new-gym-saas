import { getGlobalSettings } from "@/app/actions/global-settings";
import { protectSuperAdmin } from "@/lib/rbac";
import { Settings, Shield, Globe, Lock, Megaphone } from "lucide-react";
import BrandingSettingsForm from "./BrandingSettingsForm";
import SystemGovernanceForm from "./SystemGovernanceForm";
import AnnouncementForm from "./AnnouncementForm";

export const dynamic = "force-dynamic";

export default async function GlobalSettingsPage() {
    await protectSuperAdmin();
    const settings = await getGlobalSettings();

    return (
        <div className="settings-page" style={{ padding: '2rem' }}>
            <div className="page-header" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'var(--grad-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                    }}>
                        <Settings size={24} />
                    </div>
                    <h1>Global Settings</h1>
                </div>
                <p style={{ color: 'var(--muted-foreground)' }}>Configure platform-wide branding, security policies, and system defaults.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) 1fr', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Branding Section */}
                    <BrandingSettingsForm initialSettings={settings} />

                    {/* Announcement Section */}
                    <AnnouncementForm initialSettings={settings} />

                    {/* SEO Placeholder */}
                    <div className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: '#f8fafc' }}><Megaphone size={20} /></div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>SEO & Meta Tags</h3>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginBottom: '1.5rem' }}>
                            Configure the default title and description that appear when your platform is shared on social media or search engines.
                        </p>
                        <div style={{ padding: '1.5rem', border: '2px dashed var(--border)', borderRadius: '1rem', textAlign: 'center', opacity: 0.6 }}>
                            <Lock size={20} style={{ margin: '0 auto 0.5rem' }} />
                            <span style={{ fontSize: '0.875rem' }}>SEO management coming in the next update</span>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Governance & Maintenance Section */}
                    <SystemGovernanceForm initialSettings={settings} />

                    <div className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ padding: '0.5rem', borderRadius: '0.5rem', background: '#f8fafc' }}><Globe size={20} /></div>
                            <h3 style={{ fontSize: '1.125rem' }}>Domain & Email</h3>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>Manage custom domains, SMTP settings, and platform-wide email templates.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
