import mongoose, { Schema } from "mongoose";

const EmailConfigSchema = new Schema(
  {
    fromName: { type: String, trim: true },
    fromEmail: { type: String, trim: true },
    replyTo: { type: String, trim: true },
    smtpHost: { type: String, trim: true },
    smtpPort: { type: Number },
    smtpUser: { type: String, trim: true },
    smtpPass: { type: String, trim: true },
  },
  { _id: false }
);

const TenantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    domain: { type: String, trim: true },
    logo: { type: String, trim: true },
    primaryColor: { type: String, trim: true },
    ebookTitle: { type: String, trim: true },
    ebookPrice: { type: Number },
    ebookAvailable: { type: Boolean, default: true },
    ebookUrl: { type: String, trim: true },
    ebookFilePath: { type: String, trim: true },
    paymentKey: { type: String, trim: true },
    emailConfig: { type: EmailConfigSchema },
    planId: { type: Schema.Types.ObjectId, ref: "Plan" },
    isActive: { type: Boolean, default: true },
    billingStatus: {
      type: String,
      enum: ["trial", "active", "past_due", "canceled"],
      default: "trial",
    },
    maxLeads: { type: Number },
    featureLimits: { type: Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const Tenant =
  mongoose.models.Tenant || mongoose.model("Tenant", TenantSchema);
