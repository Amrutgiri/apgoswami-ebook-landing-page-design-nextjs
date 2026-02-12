import mongoose, { Schema } from "mongoose";

const PlanSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    planType: {
      type: String,
      required: true,
      enum: ["starter", "growth", "enterprise"],
      default: "starter",
    },
    maxLeads: { type: Number, default: 1000 },
    featureLimits: {
      type: Schema.Types.Mixed,
      default: {},
    },
    interval: {
      type: String,
      required: true,
      enum: ["monthly", "yearly"],
      default: "monthly",
    },
    active: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const Plan = mongoose.models.Plan || mongoose.model("Plan", PlanSchema);
