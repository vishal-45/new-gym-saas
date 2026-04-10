"use client";

import { useState } from "react";
import { Smartphone, CheckCircle2, Copy, Info, Loader2 } from "lucide-react";
import { submitManualPayment } from "@/app/actions/payments";

export default function UPIPayment({
    upiId,
    amount,
    planName,
    planId
}: {
    upiId: string,
    amount: number,
    planName: string,
    planId: string
}) {
    const [step, setStep] = useState<"QR" | "TXID" | "SUCCESS">("QR");
    const [txId, setTxId] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Generate UPI standard Payment Link
    const upiLink = `upi://pay?pa=${upiId}&pn=GymPayment&am=${amount}&cu=INR&tn=Gym+Membership+${planName.replace(/\s/g, '+')}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(upiId);
        alert("UPI ID copied!");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!txId) return;

        setLoading(true);
        setError("");

        try {
            await submitManualPayment({
                planId,
                amount,
                transactionId: txId,
                description: `Manual UPI Payment for ${planName}`,
            });
            setStep("SUCCESS");
        } catch (err: any) {
            setError(err.message || "Failed to submit payment");
        } finally {
            setLoading(false);
        }
    };

    if (step === "SUCCESS") {
        return (
            <div className="card" style={{ textAlign: "center", padding: "3rem 2rem" }}>
                <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: "1.5rem" }} />
                <h3 style={{ fontSize: "1.5rem", fontWeight: "800", marginBottom: "1rem" }}>Payment Submitted!</h3>
                <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>
                    Your transaction ID <strong>{txId}</strong> has been sent for verification. <br />
                    Your membership will be updated once the Admin approves the payment.
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="btn-premium"
                >
                    Back to Payments
                </button>
            </div>
        );
    }

    return (
        <div className="card" style={{ maxWidth: "500px", margin: "0 auto", padding: "2rem" }}>
            {step === "QR" ? (
                <div style={{ textAlign: "center" }}>
                    <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "1.5rem" }}>Pay via UPI</h3>

                    <div style={{
                        background: "white",
                        padding: "1rem",
                        borderRadius: "1rem",
                        display: "inline-block",
                        border: "1px solid var(--border)",
                        marginBottom: "1.5rem"
                    }}>
                        <img src={qrUrl} alt="UPI QR Code" style={{ width: "200px", height: "200px" }} />
                    </div>

                    <div style={{ marginBottom: "2rem" }}>
                        <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)", marginBottom: "0.5rem" }}>Scan QR or Pay to:</p>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem",
                            background: "var(--secondary)",
                            padding: "0.75rem 1rem",
                            borderRadius: "0.75rem",
                            fontWeight: "700"
                        }}>
                            {upiId}
                            <button onClick={handleCopy} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)" }}>
                                <Copy size={16} />
                            </button>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "1rem" }}>
                        <button
                            className="btn-premium"
                            style={{ flex: 1 }}
                            onClick={() => setStep("TXID")}
                        >
                            I have paid
                        </button>
                    </div>
                </div>
            ) : (
                <div>
                    <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.5rem" }}>Confirm Payment</h3>
                    <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)", marginBottom: "1.5rem" }}>
                        Please enter your 12-digit transaction ID from your UPI app.
                    </p>

                    <form onSubmit={handleSubmit}>
                        {error && (
                            <div style={{ padding: "0.75rem", background: "#fee2e2", color: "#dc2626", borderRadius: "0.5rem", marginBottom: "1rem", fontSize: "0.875rem" }}>
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label" style={{ fontWeight: "700" }}>Transaction ID / UTR</label>
                            <input
                                className="form-input"
                                placeholder="e.g. 132456789012"
                                value={txId}
                                onChange={(e) => setTxId(e.target.value)}
                                required
                            />
                        </div>

                        <div style={{
                            padding: "1rem",
                            background: "#eff6ff",
                            borderRadius: "10px",
                            border: "1px solid #bfdbfe",
                            display: "flex",
                            gap: "0.75rem",
                            marginBottom: "1.5rem"
                        }}>
                            <Info size={18} color="#3b82f6" style={{ flexShrink: 0 }} />
                            <p style={{ fontSize: "0.8125rem", color: "#1e40af", lineHeight: "1.5" }}>
                                admin will verify this ID against our bank statement to approve your membership.
                            </p>
                        </div>

                        <div style={{ display: "flex", gap: "1rem" }}>
                            <button
                                type="button"
                                className="btn-secondary"
                                style={{ flex: 1 }}
                                onClick={() => setStep("QR")}
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                className="btn-premium"
                                style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                                disabled={loading}
                            >
                                {loading && <Loader2 size={18} className="animate-spin" />}
                                Submit Proof
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
