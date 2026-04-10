import { CreditCard, Wallet, AlertCircle } from "lucide-react";

export default function SubscriptionsPlaceholder() {
    return (
        <div style={{ padding: '2rem' }}>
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
                        <CreditCard size={24} />
                    </div>
                    <h1>Tenant Subscriptions</h1>
                </div>
                <p style={{ color: 'var(--muted-foreground)' }}>Manage platform billing, plan tiers, and payment status for all gyms.</p>
            </div>

            <div className="card" style={{ padding: '5rem 2rem', textAlign: 'center' }}>
                <Wallet size={64} style={{ color: 'var(--muted-foreground)', marginBottom: '1.5rem', opacity: 0.3 }} />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>Subscription Center Under Construction</h2>
                <p style={{ color: 'var(--muted-foreground)', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
                    This section will allow you to manage global billing cycles, create custom discount codes for gyms, and handle bulk subscription adjustments.
                </p>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 2rem', background: '#fffbeb', color: '#b45309', borderRadius: '1rem', fontSize: '0.875rem', border: '1px solid #fde68a' }}>
                    <AlertCircle size={20} /> Currently, you can manage individual gym plans via the "Registered Gyms" details page.
                </div>
            </div>
        </div>
    );
}
