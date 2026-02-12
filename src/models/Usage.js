import mongoose, { Schema } from "mongoose";

const UsageSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    date: { type: String, required: true },
    leadsCreated: { type: Number, default: 0 },
    emailsSent: { type: Number, default: 0 },
    ordersPaid: { type: Number, default: 0 },
  },
  { timestamps: false }
);

UsageSchema.index({ tenantId: 1, date: 1 }, { unique: true });

export const Usage =
  mongoose.models.Usage || mongoose.model("Usage", UsageSchema);
