import { connectToDatabase } from "@/lib/mongodb";
import { Usage } from "@/models/Usage";

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function incrementUsage(tenantId, fields = {}) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }

  const date = getTodayKey();
  const inc = {};
  for (const [key, value] of Object.entries(fields)) {
    inc[key] = Number(value) || 0;
  }

  return Usage.findOneAndUpdate(
    { tenantId, date },
    { $inc: inc, $setOnInsert: { tenantId, date } },
    { upsert: true, new: true }
  ).lean();
}
