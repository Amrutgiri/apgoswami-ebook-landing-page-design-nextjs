import { connectToDatabase } from "@/lib/mongodb";
import { Payment } from "@/models/Payment";

export async function recordPayment(data) {
  await connectToDatabase();
  if (!data.tenantId) {
    throw new Error("Missing tenantId.");
  }

  const existing = await Payment.findOne({
    tenantId: data.tenantId,
    $or: [{ orderId: data.orderId }, { paymentId: data.paymentId }],
  }).lean();

  if (existing) {
    return existing;
  }

  const payment = await Payment.create(data);
  return payment.toObject();
}

export async function markPaymentEmailSent(paymentId, tenantId) {
  await connectToDatabase();
  return Payment.findOneAndUpdate(
    { paymentId, tenantId },
    { emailSent: true, emailSentAt: new Date() },
    { new: true }
  ).lean();
}
