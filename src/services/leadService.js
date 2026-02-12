import { connectToDatabase } from "@/lib/mongodb";
import { Lead } from "@/models/Lead";

export async function createLead(data) {
  await connectToDatabase();
  if (!data.tenantId) {
    throw new Error("Missing tenantId.");
  }
  const existing = await Lead.findOne({
    tenantId: data.tenantId,
    email: data.email.toLowerCase(),
    source: data.source,
  });

  if (existing) {
    return { lead: existing.toObject(), created: false };
  }

  const lead = await Lead.create(data);
  return { lead: lead.toObject(), created: true };
}

export async function listLeads({
  page = 1,
  limit = 50,
  email,
  locale,
  tenantId,
} = {}) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;
  const emailFilter =
    typeof email === "string" && email.trim()
      ? { email: { $regex: email.trim(), $options: "i" } }
      : {};
  const localeFilter =
    typeof locale === "string" && locale.trim()
      ? { locale: locale.trim() }
      : {};

  const [items, total] = await Promise.all([
    Lead.find({ tenantId, ...emailFilter, ...localeFilter })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Lead.countDocuments({ tenantId, ...emailFilter, ...localeFilter }),
  ]);

  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
  };
}

export async function getLeadStats(tenantId) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfLast7Days = new Date(startOfToday);
  startOfLast7Days.setDate(startOfLast7Days.getDate() - 6);

  const [total, today, last7Days] = await Promise.all([
    Lead.countDocuments({ tenantId }),
    Lead.countDocuments({ tenantId, createdAt: { $gte: startOfToday } }),
    Lead.countDocuments({ tenantId, createdAt: { $gte: startOfLast7Days } }),
  ]);

  return { total, today, last7Days };
}

export async function exportLeads({ email, tenantId } = {}) {
  await connectToDatabase();
  if (!tenantId) {
    throw new Error("Missing tenantId.");
  }
  const emailFilter =
    typeof email === "string" && email.trim()
      ? { email: { $regex: email.trim(), $options: "i" } }
      : {};
  const leads = await Lead.find({ tenantId, ...emailFilter })
    .sort({ createdAt: -1 })
    .lean();
  return leads;
}

export async function markLeadEmailSent(leadId) {
  await connectToDatabase();
  return Lead.findByIdAndUpdate(
    leadId,
    { emailSentAt: new Date(), ebookSent: true, ebookSentAt: new Date() },
    { new: true }
  ).lean();
}

export async function markLeadEmailSentByEmail(email, tenantId) {
  if (!email) return null;
  await connectToDatabase();
  return Lead.findOneAndUpdate(
    { tenantId, email: email.toLowerCase() },
    { emailSentAt: new Date(), ebookSent: true, ebookSentAt: new Date() },
    { new: true }
  ).lean();
}
