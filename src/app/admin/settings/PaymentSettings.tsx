"use client";

import { useState } from "react";
import { updateGymPaymentSettings } from "@/app/actions/gym";
import { CreditCard, ShieldCheck, ExternalLink, Info, Smartphone, CheckCircle2 } from "lucide-react";

export default function PaymentSettings({ gym }: { gym: any }) {
    const [loading, setLoading] = useState(false);
    const [provider, setProvider] = useState<"RAZORPAY" | "MANUAL_UPI" | "NONE">(gym?.paymentProvider || "NONE");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = {
            paymentProvider: provider,
            razorpayEnabled: provider === "RAZORPAY",
            razorpayKeyId: formData.get("razorpayKeyId") as string,
            razorpayKeySecret: formData.get("razorpayKeySecret") as string,
            upiId: formData.get("upiId") as string,
        };

        try {
            await updateGymPaymentSettings(data);
            alert("Payment settings updated successfully!");
        } catch (error: any) {
            alert(error.message || "Failed to update settings");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card" style={{ maxWidth: "600px", marginTop: "2rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem" }}>
                <div style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    background: "var(--grad-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white"
                }}>
                    <CreditCard size={20} />
                </div>
                <div>
                    <h2 style={{ fontSize: "1.25rem", fontWeight: "700" }}>Payment Methods</h2>
                    <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)" }}>Choose how you want to receive payments from members.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
                    <div
                        onClick={() => setProvider("RAZORPAY")}
                        style={{
                            padding: "1.25rem",
                            borderRadius: "12px",
                            border: `2px solid ${provider === "RAZORPAY" ? "var(--primary)" : "var(--border)"}`,
                            background: provider === "RAZORPAY" ? "rgba(37, 99, 235, 0.04)" : "white",
                            cursor: "pointer",
                            position: "relative",
                            transition: "all 0.2s"
                        }}
                    >
                        {provider === "RAZORPAY" && <CheckCircle2 size={16} style={{ position: "absolute", top: "10px", right: "10px", color: "var(--primary)" }} />}
                        <div style={{ fontWeight: "700", marginBottom: "0.25rem" }}>Razorpay</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>Automated online payments & automated membership updates.</div>
                    </div>

                    <div
                        onClick={() => setProvider("MANUAL_UPI")}
                        style={{
                            padding: "1.25rem",
                            borderRadius: "12px",
                            border: `2px solid ${provider === "MANUAL_UPI" ? "var(--primary)" : "var(--border)"}`,
                            background: provider === "MANUAL_UPI" ? "rgba(37, 99, 235, 0.04)" : "white",
                            cursor: "pointer",
                            position: "relative",
                            transition: "all 0.2s"
                        }}
                    >
                        {provider === "MANUAL_UPI" && <CheckCircle2 size={16} style={{ position: "absolute", top: "10px", right: "10px", color: "var(--primary)" }} />}
                        <div style={{ fontWeight: "700", marginBottom: "0.25rem" }}>Manual UPI</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>Personal UPI ID. Requires manual verification of payments.</div>
                    </div>
                </div>

                {provider === "RAZORPAY" && (
                    <div className="payment-fields animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginBottom: "2rem" }}>
                        <div className="form-group">
                            <label className="form-label">Razorpay Key ID</label>
                            <input
                                name="razorpayKeyId"
                                className="form-input"
                                defaultValue={gym?.razorpayKeyId || ""}
                                required
                                placeholder="rzp_live_..."
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Razorpay Key Secret</label>
                            <input
                                name="razorpayKeySecret"
                                type="password"
                                className="form-input"
                                defaultValue={gym?.razorpayKeySecret || ""}
                                required
                                placeholder="••••••••••••••••"
                            />
                        </div>

                        <div style={{ padding: "1rem", background: "#eff6ff", borderRadius: "10px", border: "1px solid #bfdbfe", display: "flex", gap: "0.75rem" }}>
                            <Info size={18} color="#3b82f6" style={{ flexShrink: 0 }} />
                            <div style={{ fontSize: "0.8125rem", color: "#1e40af", lineHeight: "1.5" }}>
                                <strong>Setup:</strong> Go to Razorpay Dashboard &gt; Settings &gt; API Keys to find these. Online payments directly renew memberships.
                            </div>
                        </div>
                    </div>
                )}

                {provider === "MANUAL_UPI" && (
                    <div className="payment-fields animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginBottom: "2rem" }}>
                        <div className="form-group">
                            <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <Smartphone size={16} /> Your Personal UPI ID
                            </label>
                            <input
                                name="upiId"
                                className="form-input"
                                defaultValue={gym?.upiId || ""}
                                required
                                placeholder="example@oksbi"
                            />
                            <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", marginTop: "0.5rem" }}>
                                Members will see this ID/QR and upload proof of payment for your approval.
                            </p>
                        </div>
                    </div>
                )}

                {provider !== "NONE" && (
                    <button
                        type="submit"
                        className="btn-premium"
                        disabled={loading}
                        style={{ width: "100%", height: "3rem", fontWeight: "700" }}
                    >
                        {loading ? "Processing..." : "Deploy Payment Method"}
                    </button>
                )}
            </form>
        </div>
    );
}
