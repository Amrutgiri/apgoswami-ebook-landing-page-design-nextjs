import mongoose, { Schema } from "mongoose";

const OrderSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    amount: { type: Number, required: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    invoiceNumber: { type: String },
    invoiceGeneratedAt: { type: Date },
    status: {
      type: String,
      required: true,
      enum: ["CREATED", "PAID", "FAILED"],
      default: "CREATED",
    },
    followUpStep: { type: Number, default: 0 },
    lastEmailSentAt: { type: Date },
    followUpCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    locale: { type: String, default: "en" },
    tenantBrand: {
      name: { type: String, trim: true },
      logo: { type: String, trim: true },
      primaryColor: { type: String, trim: true },
      supportEmail: { type: String, trim: true },
      senderEmail: { type: String, trim: true },
      senderName: { type: String, trim: true },
    },
  },
  { timestamps: false }
);

OrderSchema.index({ tenantId: 1, invoiceNumber: 1 }, { unique: true, sparse: true });

export const Order =
  mongoose.models.Order || mongoose.model("Order", OrderSchema);
