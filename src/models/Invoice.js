import mongoose, { Schema } from "mongoose";

const InvoiceSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    invoiceNumber: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

InvoiceSchema.index({ tenantId: 1, invoiceNumber: 1 }, { unique: true });

export const Invoice =
  mongoose.models.Invoice || mongoose.model("Invoice", InvoiceSchema);
