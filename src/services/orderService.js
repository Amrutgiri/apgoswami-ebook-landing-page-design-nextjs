import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Counter } from "@/models/Counter";

export async function listOrders({ page = 1, limit = 50, tenantId } = {}) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    Order.find({ tenantId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments({ tenantId }),
  ]);

  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
  };
}

export async function exportOrders(tenantId) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }
  return Order.find({ tenantId }).sort({ createdAt: -1 }).lean();
}

export async function generateInvoiceNumber(tenantId) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { tenantId, name: `invoice-${year}` },
    { $inc: { value: 1 } },
    { new: true, upsert: true }
  ).lean();

  const sequence = String(counter.value).padStart(4, "0");
  return `INV-${year}-${sequence}`;
}
