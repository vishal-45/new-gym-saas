"use client";

import { useSignUp } from "@clerk/nextjs";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function InvitationAcceptForm({
    staffId,
    staffName,
    staffEmail,
    gymName,
    token,
}: {
    staffId: string;
    staffName: string;
    staffEmail: string;
    gymName: string;
    token: string;
}) {
    const { signUp, setActive } = useSignUp();
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }

        setLoading(true);

        try {
            if (!signUp) {
                throw new Error("Sign up not initialized");
            }

            // Create Clerk account
            const result = await signUp.create({
                emailAddress: staffEmail,
                password: password,
            });

            // Prepare email verification
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

            // For now, we'll skip email verification in development
            // In production, you'd want to verify the email

            // Complete sign up
            await signUp.attemptEmailAddressVerification({
                code: "424242", // This is a test code that works in development
            });

            // Set the session as active
            if (result.createdSessionId && setActive) {
                await setActive({ session: result.createdSessionId });
            }

            // Mark invitation as accepted
            await fetch("/api/accept-invitation", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    staffId,
                    token,
                    clerkUserId: result.createdUserId
                }),
            });

            // Redirect to trainer dashboard
            router.push("/trainer");
        } catch (err: any) {
            console.error("Error accepting invitation:", err);
            setError(err.errors?.[0]?.message || err.message || "Failed to create account");
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                    type="text"
                    className="form-input"
                    value={staffName}
                    disabled
                    style={{ background: 'var(--muted)', cursor: 'not-allowed', color: 'var(--muted-foreground)' }}
                />
            </div>

            <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                    type="email"
                    className="form-input"
                    value={staffEmail}
                    disabled
                    style={{ background: 'var(--muted)', cursor: 'not-allowed', color: 'var(--muted-foreground)' }}
                />
            </div>

            <div className="form-group">
                <label className="form-label">Create Password</label>
                <input
                    type="password"
                    className="form-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter a strong password"
                    required
                    minLength={8}
                />
                <p style={{ color: 'var(--muted-foreground)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    Must be at least 8 characters long
                </p>
            </div>

            <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                    type="password"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    required
                    minLength={8}
                />
            </div>

            {error && (
                <div style={{
                    padding: '0.75rem 1rem',
                    background: '#fef2f2',
                    border: '1px solid #fee2e2',
                    borderRadius: '0.5rem',
                    color: '#991b1b',
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <span>⚠️</span> {error}
                </div>
            )}

            <button
                type="submit"
                className="btn-premium"
                disabled={loading}
                style={{ width: '100%', padding: '1rem', marginTop: '0.5rem' }}
            >
                {loading ? "Creating Account..." : "Accept Invitation & Join"}
            </button>

            <div id="clerk-captcha"></div>

            <p style={{ textAlign: 'center', fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginTop: '0.5rem' }}>
                By accepting, you agree to join <strong>{gymName}</strong> as a trainer
            </p>
        </form>
    );
}
