import { currentUser } from "@clerk/nextjs/server";
import { isSuperAdmin } from "@/lib/rbac";
import Link from "next/link";
import { ShieldAlert, Fingerprint, Copy, CheckCircle } from "lucide-react";

export default async function SuperAdminSetupPage() {
    const user = await currentUser();
    const superAdminStatus = await isSuperAdmin();

    if (!user) {
        return (
            <div className="card" style={{ maxWidth: '500px', margin: '100px auto', textAlign: 'center' }}>
                <ShieldAlert size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
                <h2>Auth Required</h2>
                <p>Please sign in to your main account first.</p>
                <Link href="/sign-in" className="btn-premium" style={{ marginTop: '1rem', display: 'inline-block' }}>Sign In</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '800px', margin: '60px auto', padding: '0 20px' }}>
            <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '1rem', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                        <Fingerprint size={32} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: '700' }}>Super Admin Setup</h1>
                        <p style={{ color: 'var(--muted-foreground)' }}>Follow these steps to enable global platform management.</p>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Step 1 */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ fontWeight: '800', fontSize: '1.5rem', color: 'var(--primary)', opacity: 0.3 }}>01</div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ marginBottom: '0.5rem' }}>Copy Your User ID</h3>
                            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                This is your unique identifier from Clerk. You need to tell the app that this specific ID has Super Admin powers.
                            </p>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                background: 'var(--accent)',
                                padding: '1rem',
                                borderRadius: '0.75rem',
                                border: '1px solid var(--border)',
                                fontFamily: 'monospace'
                            }}>
                                <span style={{ fontWeight: '600' }}>{user.id}</span>
                                <div style={{ color: 'var(--primary)', cursor: 'pointer' }}>
                                    <Copy size={18} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ fontWeight: '800', fontSize: '1.5rem', color: 'var(--primary)', opacity: 0.3 }}>02</div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ marginBottom: '0.5rem' }}>Update Environment Variables</h3>
                            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                Open your <code>.env</code> file in the project root and add the following line:
                            </p>
                            <pre style={{
                                background: '#1e1e1e',
                                color: '#d4d4d4',
                                padding: '1rem',
                                borderRadius: '0.75rem',
                                fontSize: '0.875rem',
                                overflowX: 'auto'
                            }}>
                                SUPER_ADMIN_IDS="{user.id}"
                            </pre>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ fontWeight: '800', fontSize: '1.5rem', color: 'var(--primary)', opacity: 0.3 }}>03</div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ marginBottom: '0.5rem' }}>Restart & Verify</h3>
                            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                                Restart your development server. If successful, the status below will turn green and you'll see "Super Admin" in the sidebar.
                            </p>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1.25rem',
                                borderRadius: '1rem',
                                background: superAdminStatus ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                border: `1px solid ${superAdminStatus ? '#10b981' : '#f59e0b'}`,
                                color: superAdminStatus ? '#065f46' : '#92400e'
                            }}>
                                {superAdminStatus ? <CheckCircle size={24} /> : <ShieldAlert size={24} />}
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontWeight: '700', fontSize: '1rem' }}>
                                        Current Status: {superAdminStatus ? 'AUTHENTICATED SUPER ADMIN' : 'STANDARD USER'}
                                    </p>
                                    <p style={{ fontSize: '0.8125rem', opacity: 0.8 }}>
                                        {superAdminStatus
                                            ? 'You have full access to global tenant management.'
                                            : 'Waiting for environment variable update...'}
                                    </p>
                                </div>
                                {superAdminStatus && (
                                    <Link href="/super-admin" className="btn-premium" style={{ fontSize: '0.8125rem' }}>
                                        Enter Dashboard
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
