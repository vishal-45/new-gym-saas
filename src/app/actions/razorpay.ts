"use server";

import prisma from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import { revalidatePath } from "next/cache";

/**
 * Creates a Razorpay order on behalf of a specific gym (tenant)
 */
export async function createRazorpayOrder(planId: string) {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) throw new Error("Unauthorized");

    // 1. Find member and internal gym ID
    const member = await prisma.member.findFirst({
        where: {
            OR: [
                { clerkId: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        },
        include: { gym: true }
    });

    if (!member || !member.gym) throw new Error("Member or Gym not found");

    const gym = member.gym;

    // 2. Check if gym has Razorpay enabled
    if (!gym.razorpayEnabled || !gym.razorpayKeyId || !gym.razorpayKeySecret) {
        throw new Error("Online payments are not enabled for this gym.");
    }

    // 3. Get Plan details
    const plan = await prisma.membershipPlan.findUnique({
        where: { id: planId }
    });

    if (!plan) throw new Error("Plan not found");

    // 4. Initialize Razorpay with Gym's credentials
    const razorpay = new Razorpay({
        key_id: gym.razorpayKeyId,
        key_secret: gym.razorpayKeySecret
    });

    // 5. Create Order
    const options = {
        amount: Math.round(plan.price * 100), // amount in smallest currency unit (paise)
        currency: "INR",
        receipt: `receipt_${Date.now()}_${member.id}`,
        notes: {
            planId: plan.id,
            memberId: member.id,
            gymId: gym.id
        }
    };

    try {
        const order = await razorpay.orders.create(options);
        return {
            success: true,
            orderId: order.id,
            amount: order.amount,
            keyId: gym.razorpayKeyId, // Need this for frontend
            gymName: gym.name,
            memberName: member.name,
            memberEmail: member.email,
            memberPhone: member.phone
        };
    } catch (error: any) {
        console.error("Razorpay Order Creation Error:", error);
        throw new Error(error.description || "Failed to initialize payment");
    }
}

/**
 * Verifies the payment signature and activates the subscription
 */
export async function verifyRazorpayPayment(data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    planId: string;
}) {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const member = await prisma.member.findFirst({
        where: { clerkId: userId },
        include: { gym: true }
    });

    if (!member || !member.gym) throw new Error("Member not found");

    const gym = member.gym;

    // 1. Re-verify signature on server
    const generated_signature = crypto
        .createHmac("sha256", gym.razorpayKeySecret!)
        .update(data.razorpay_order_id + "|" + data.razorpay_payment_id)
        .digest("hex");

    if (generated_signature !== data.razorpay_signature) {
        throw new Error("Payment verification failed: Invalid signature");
    }

    // 2. Get Plan details for sub duration
    const plan = await prisma.membershipPlan.findUnique({
        where: { id: data.planId }
    });
    if (!plan) throw new Error("Plan not found");

    // 3. Create Record in database
    try {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + plan.duration);

        await prisma.$transaction([
            // Create Subscription
            prisma.subscription.create({
                data: {
                    memberId: member.id,
                    planId: plan.id,
                    startDate,
                    endDate,
                    status: "ACTIVE",
                    gymId: gym.id
                }
            }),
            // Record Payment
            prisma.payment.create({
                data: {
                    memberId: member.id,
                    amount: plan.price,
                    method: "ONLINE",
                    status: "PAID",
                    description: `Online payment for ${plan.name}`,
                    gymId: gym.id,
                    razorpayOrderId: data.razorpay_order_id,
                    razorpayPaymentId: data.razorpay_payment_id,
                    razorpaySignature: data.razorpay_signature
                }
            }),
            // Update Member Status
            prisma.member.update({
                where: { id: member.id },
                data: { status: "ACTIVE" }
            })
        ]);

        revalidatePath("/member/payments");
        return { success: true };
    } catch (error) {
        console.error("Database Update Error after Payment:", error);
        throw new Error("Payment successful but failed to update record. Please contact support.");
    }
}
