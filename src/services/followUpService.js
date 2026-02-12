import { connectToDatabase } from "@/lib/mongodb";
import { Lead } from "@/models/Lead";
import { Order } from "@/models/Order";
import { sendFollowUpEmail } from "@/lib/email";
import { env } from "@/config/env";
import { incrementUsage } from "@/services/usageService";

const FOLLOW_UP_SEQUENCE = [
  { step: 1, day: 2 },
  { step: 2, day: 5 },
  { step: 3, day: 7 },
];

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MAX_RETRIES = 2;

function getDaysSince(dateValue) {
  if (!dateValue) return Number.POSITIVE_INFINITY;
  const now = Date.now();
  const then = new Date(dateValue).getTime();
  return (now - then) / (1000 * 60 * 60 * 24);
}

function getNextStep(currentStep) {
  return FOLLOW_UP_SEQUENCE.find((item) => item.step === currentStep + 1);
}

function isValidEmail(email) {
  return EMAIL_REGEX.test(email || "");
}

function getMaxFollowups() {
  const configured = Number(env.MAX_FOLLOWUP_EMAILS);
  if (Number.isFinite(configured) && configured > 0) {
    return Math.min(configured, FOLLOW_UP_SEQUENCE.length);
  }
  return FOLLOW_UP_SEQUENCE.length;
}

async function sendWithRetry(to, name, day, locale, brand) {
  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await sendFollowUpEmail(to, name, day, locale, brand);
      return { ok: true };
    } catch (error) {
      lastError = error;
    }
  }
  return { ok: false, error: lastError };
}

async function processCollection({
  Model,
  emailField = "email",
  nameField = "name",
  filter = {},
}) {
  await connectToDatabase();
  const candidates = await Model.find({
    followUpCompleted: false,
    ...filter,
  }).lean();

  const results = { processed: 0, sent: 0, completed: 0 };
  const maxFollowups = getMaxFollowups();

  for (const doc of candidates) {
    const currentStep = Number(doc.followUpStep || 0);
    const emailValue = doc[emailField];
    if (!isValidEmail(emailValue)) {
      continue;
    }

    if (currentStep >= maxFollowups) {
      await Model.findByIdAndUpdate(doc._id, { followUpCompleted: true });
      results.completed += 1;
      continue;
    }

    const next = getNextStep(currentStep);

    if (!next) {
      await Model.findByIdAndUpdate(doc._id, { followUpCompleted: true });
      results.completed += 1;
      continue;
    }

    const daysSinceLast = getDaysSince(doc.lastEmailSentAt);
    if (daysSinceLast < next.day) {
      continue;
    }

    results.processed += 1;
    const result = await sendWithRetry(
      doc[emailField],
      doc[nameField],
      next.day,
      doc.locale || "en",
      doc.tenantBrand
    );

    if (!result.ok) {
      continue;
    }

    await Model.findByIdAndUpdate(doc._id, {
      followUpStep: next.step,
      lastEmailSentAt: new Date(),
      followUpCompleted: next.step >= maxFollowups,
    });
    if (doc.tenantId) {
      await incrementUsage(doc.tenantId, { emailsSent: 1 });
    }
    results.sent += 1;
  }

  return results;
}

export async function processLeadFollowUps(tenantId) {
  return processCollection({
    Model: Lead,
    filter: { ebookSent: true, tenantId },
  });
}

export async function processOrderFollowUps(tenantId) {
  return processCollection({
    Model: Order,
    filter: { status: "PAID", tenantId },
  });
}

async function sendNextFollowUp(Model, doc, emailField = "email", nameField = "name") {
  const maxFollowups = getMaxFollowups();
  const currentStep = Number(doc.followUpStep || 0);

  if (doc.followUpCompleted || currentStep >= maxFollowups) {
    return { sent: false, reason: "completed" };
  }

  const next = getNextStep(currentStep);
  if (!next) {
    await Model.findByIdAndUpdate(doc._id, { followUpCompleted: true });
    return { sent: false, reason: "completed" };
  }

  const emailValue = doc[emailField];
  if (!isValidEmail(emailValue)) {
    return { sent: false, reason: "invalid-email" };
  }

  const result = await sendWithRetry(
    doc[emailField],
    doc[nameField],
    next.day,
    doc.locale || "en",
    doc.tenantBrand
  );
  if (!result.ok) {
    return { sent: false, reason: "send-failed" };
  }

  await Model.findByIdAndUpdate(doc._id, {
    followUpStep: next.step,
    lastEmailSentAt: new Date(),
    followUpCompleted: next.step >= maxFollowups,
  });

  return { sent: true, step: next.step };
}

export async function resendLeadFollowUp(leadId, tenantId) {
  await connectToDatabase();
  const lead = await Lead.findOne({ _id: leadId, tenantId }).lean();
  if (!lead) return { sent: false, reason: "not-found" };
  return sendNextFollowUp(Lead, lead);
}

export async function resendOrderFollowUp(orderId, tenantId) {
  await connectToDatabase();
  const order = await Order.findOne({ _id: orderId, tenantId }).lean();
  if (!order) return { sent: false, reason: "not-found" };
  return sendNextFollowUp(Order, order);
}
