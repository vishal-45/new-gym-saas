"use client";

import { useEffect, useState } from "react";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/app/actions/razorpay";
import { Loader2, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function RazorpayCheckout({
    planId,
    planName,
    price
}: {
    planId: string;
    planName: string;
    price: number;
}) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const loadScript = (src: string) => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = src;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        setLoading(true);

        const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");

        if (!res) {
            alert("Razorpay SDK failed to load. Are you online?");
            setLoading(false);
            return;
        }

        try {
            // 1. Create Order via Server Action
            const orderData = await createRazorpayOrder(planId);

            // 2. Configure Razorpay Options
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: "INR",
                name: orderData.gymName,
                description: `Purchase ${planName}`,
                order_id: orderData.orderId,
                handler: async function (response: any) {
                    // 3. Verify Payment
                    try {
                        setLoading(true);
                        const verifyRes = await verifyRazorpayPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId: planId
                        });

                        if (verifyRes.success) {
                            alert("Payment Successful! Welcome aboard.");
                            router.refresh(); // Refresh to show new subscription
                        }
                    } catch (err: any) {
                        alert(err.message || "Payment verification failed");
                    } finally {
                        setLoading(false);
                    }
                },
                prefill: {
                    name: orderData.memberName,
                    email: orderData.memberEmail || "",
                    contact: orderData.memberPhone || ""
                },
                theme: {
                    color: "#2563eb"
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

            paymentObject.on('payment.failed', function (response: any) {
                alert(`Payment failed: ${response.error.description}`);
            });

        } catch (error: any) {
            alert(error.message || "Failed to initiate payment");
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handlePayment}
            disabled={loading}
            className="btn-premium"
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.2rem',
                fontSize: '0.95rem'
            }}
        >
            {loading ? (
                <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                </>
            ) : (
                <>
                    <CreditCard size={18} />
                    Buy Now for ₹{price.toLocaleString()}
                </>
            )}
        </button>
    );
}
