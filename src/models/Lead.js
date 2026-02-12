import mongoose, { Schema } from "mongoose";

const LeadSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [120, "Name cannot exceed 120 characters."],
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address."],
    },
    source: {
      type: String,
      required: [true, "Source is required."],
      trim: true,
      maxlength: [120, "Source cannot exceed 120 characters."],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    ebookSent: {
      type: Boolean,
      default: false,
    },
    ebookSentAt: {
      type: Date,
    },
    emailSentAt: {
      type: Date,
    },
    followUpStep: {
      type: Number,
      default: 0,
    },
    lastEmailSentAt: {
      type: Date,
    },
    followUpCompleted: {
      type: Boolean,
      default: false,
    },
    locale: {
      type: String,
      default: "en",
    },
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

LeadSchema.index({ tenantId: 1, email: 1, source: 1 }, { unique: true });

export const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
