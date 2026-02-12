import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import { env } from "@/config/env";

function getAmountInPaise() {
  const raw = env.PAYMENT_AMOUNT;
  if (!raw) return null;
  const amountNumber = Number(raw);
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) return null;
  return Math.round(amountNumber * 100);
}

export async function POST() {
  try {
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: "Payment configuration missing." },
        { status: 500 }
      );
    }

    const amount = getAmountInPaise();
    if (!amount) {
      return NextResponse.json(
        { error: "Invalid payment amount." },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });

    const receipt = crypto.randomUUID();
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt,
    });

    return NextResponse.json({ orderId: order.id, amount });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create order." },
      { status: 500 }
    );
  }
}
