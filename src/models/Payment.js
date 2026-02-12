import mongoose, { Schema } from "mongoose";

const PaymentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, required: true, unique: true },
    signature: { type: String, required: true },
    status: { type: String, required: true, default: "PAID" },
    amount: { type: Number },
    currency: { type: String },
    email: { type: String },
    name: { type: String },
    emailSent: { type: Boolean, default: false },
    emailSentAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const Payment =
  mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
