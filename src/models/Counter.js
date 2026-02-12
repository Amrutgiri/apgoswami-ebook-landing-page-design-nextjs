import mongoose, { Schema } from "mongoose";

const CounterSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    value: { type: Number, required: true, default: 0 },
  },
  { timestamps: false }
);

CounterSchema.index({ tenantId: 1, name: 1 }, { unique: true });

export const Counter =
  mongoose.models.Counter || mongoose.model("Counter", CounterSchema);
