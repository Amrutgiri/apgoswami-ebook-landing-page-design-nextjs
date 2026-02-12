import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import { env } from "@/config/env";
import { recordPayment, markPaymentEmailSent } from "@/services/paymentService";
import { markLeadEmailSentByEmail } from "@/services/leadService";
import { sendEbookEmail } from "@/lib/email";
import { generateInvoicePDF } from "@/lib/invoice";
import { Order } from "@/models/Order";
import { generateInvoiceNumber } from "@/services/orderService";
import { getTenantByHost, mapTenantToBrand } from "@/lib/tenant";
import { incrementUsage } from "@/services/usageService";

function verifySignature({ orderId, paymentId, signature }) {
  if (!env.RAZORPAY_KEY_SECRET) return false;
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");
  return expected === signature;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const orderId = body?.orderId;
    const paymentId = body?.paymentId;
    const signature = body?.signature;
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const locale = typeof body?.locale === "string" ? body.locale.trim() : "en";
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const tenant = await getTenantByHost(host);
    if (!tenant?._id) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }
    const tenantBrand = mapTenantToBrand(tenant);

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing payment fields." },
        { status: 400 }
      );
    }

    if (!verifySignature({ orderId, paymentId, signature })) {
      return NextResponse.json(
        { error: "Invalid payment signature." },
        { status: 400 }
      );
    }

    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: "Payment configuration missing." },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.fetch(orderId);

    const paymentRecord = await recordPayment({
      tenantId: tenant._id,
      orderId,
      paymentId,
      signature,
      status: "PAID",
      amount: order?.amount,
      currency: order?.currency,
      email,
      name,
    });

    const existingOrder = await Order.findOne({
      razorpayOrderId: orderId,
      tenantId: tenant._id,
    });
    const invoiceNumber =
      existingOrder?.invoiceNumber || (await generateInvoiceNumber(tenant._id));
    const invoiceGeneratedAt = existingOrder?.invoiceGeneratedAt || new Date();

    await Order.findOneAndUpdate(
      { razorpayOrderId: orderId, tenantId: tenant._id },
      {
        tenantId: tenant._id,
        name,
        email,
        amount: order?.amount,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        status: "PAID",
        invoiceNumber,
        invoiceGeneratedAt,
        locale,
        tenantBrand,
      },
      { upsert: true }
    );

    let emailSent = false;
    try {
      if (!paymentRecord?.emailSent && email) {
        const invoiceBuffer = await generateInvoicePDF(
          {
          name,
          email,
          amount: Number(order?.amount) / 100,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          createdAt: invoiceGeneratedAt,
          invoiceNumber,
          },
          tenantBrand
        );
        await sendEbookEmail(email, name, {
          locale,
          invoiceNumber,
          brand: tenantBrand,
          attachments: [
            {
              filename: `${invoiceNumber}.pdf`,
              content: invoiceBuffer,
              contentType: "application/pdf",
            },
          ],
        });
        await markPaymentEmailSent(paymentId, tenant._id);
        await markLeadEmailSentByEmail(email, tenant._id);
        emailSent = true;
      }
    } catch (error) {
      emailSent = false;
    }

    await incrementUsage(tenant._id, {
      ordersPaid: 1,
      emailsSent: emailSent ? 1 : 0,
    });

    return NextResponse.json({
      success: true,
      orderId,
      paymentId,
      status: "PAID",
      emailSent,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
