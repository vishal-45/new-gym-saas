import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import InvitationAcceptForm from "./InvitationAcceptForm";

export default async function InvitationPage({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;

    // Find staff member by invitation token
    const staff = await prisma.staff.findUnique({
        where: { invitationToken: token },
        include: { gym: true }
    });

    // Check if token is valid
    if (!staff) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}>
                <div className="card" style={{ maxWidth: '500px', textAlign: 'center', padding: '3rem' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#dc2626' }}>❌ Invalid Invitation</h1>
                    <p style={{ color: 'var(--muted-foreground)', marginBottom: '2rem' }}>
                        This invitation link is invalid or has expired. Please contact your gym administrator.
                    </p>
                    <a href="/" className="btn-premium">
                        Go to Home
                    </a>
                </div>
            </div>
        );
    }

    // Check if already accepted
    if (staff.invitationAcceptedAt) {
        redirect("/sign-in");
    }

    // Check if invitation is expired (7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    if (staff.invitationSentAt && staff.invitationSentAt < sevenDaysAgo) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}>
                <div className="card" style={{ maxWidth: '500px', textAlign: 'center', padding: '3rem' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#f59e0b' }}>⏰ Invitation Expired</h1>
                    <p style={{ color: 'var(--muted-foreground)', marginBottom: '2rem' }}>
                        This invitation has expired. Please contact your gym administrator to resend the invitation.
                    </p>
                    <a href="/" className="btn-premium">
                        Go to Home
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--grad-dark)',
            padding: '2rem'
        }}>
            <div className="card" style={{ maxWidth: '480px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{
                        fontSize: '3.5rem',
                        marginBottom: '1rem',
                        display: 'inline-block',
                        padding: '1rem',
                        background: 'var(--secondary)',
                        borderRadius: '1.5rem'
                    }}>
                        🏢
                    </div>
                    <h1 style={{ fontSize: '2.25rem', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
                        Welcome to {staff.gym.name}
                    </h1>
                    <p style={{ color: 'var(--muted-foreground)', fontSize: '1.125rem' }}>
                        Join the team as a <strong style={{ color: 'var(--primary)' }}>{staff.role}</strong>
                    </p>
                </div>

                <InvitationAcceptForm
                    staffId={staff.id}
                    staffName={staff.name}
                    staffEmail={staff.email}
                    gymName={staff.gym.name}
                    token={token}
                />
            </div>
        </div>
    );
}
