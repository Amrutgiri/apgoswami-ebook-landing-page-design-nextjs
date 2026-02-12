import { NextResponse } from "next/server";
import { createLead, listLeads, markLeadEmailSent } from "@/services/leadService";
import { env } from "@/config/env";
import { sendEbookEmail } from "@/lib/email";
import { getTenantWithPlanByHost, mapTenantToBrand } from "@/lib/tenant";
import { incrementUsage } from "@/services/usageService";

const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;

function getClientIp(request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(key) {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(key, { start: now, count: 1 });
    return { allowed: true };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false };
  }

  entry.count += 1;
  return { allowed: true };
}

function validateLeadPayload(payload) {
  const errors = {};
  const name = typeof payload?.name === "string" ? payload.name.trim() : "";
  const email = typeof payload?.email === "string" ? payload.email.trim() : "";
  const source =
    typeof payload?.source === "string" ? payload.source.trim() : "";
  const locale =
    typeof payload?.locale === "string" ? payload.locale.trim() : "en";
  const honeypot =
    typeof payload?.company === "string" ? payload.company.trim() : "";

  if (!name || name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!source) {
    errors.source = "Source is required.";
  }

  if (honeypot) {
    errors.company = "Spam detected.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    data: { name, email, source, locale },
    errors,
  };
}

export async function GET(request) {
  try {
    const adminKey = request.headers.get("x-admin-api-key");

    if (!env.ADMIN_API_KEY || adminKey !== env.ADMIN_API_KEY) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const tenant = await getTenantByHost(host);
    if (!tenant?._id) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page");
    const limit = searchParams.get("limit");
    const leads = await listLeads({ page, limit, tenantId: tenant._id });

    return NextResponse.json({ data: leads });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch leads." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const tenant = await getTenantWithPlanByHost(host);
    const tenantBrand = mapTenantToBrand(tenant);
    if (!tenant?._id) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    const featureLimits = tenant.featureLimits || tenant.planId?.featureLimits || {};
    if (featureLimits.leadCapture === false) {
      return NextResponse.json(
        { error: "Lead capture is disabled for this tenant." },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);
    const rateKey = `${tenant._id}:${ip}`;
    const rate = checkRateLimit(rateKey);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { isValid, data, errors } = validateLeadPayload(body);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid lead data.", fields: errors },
        { status: 400 }
      );
    }

    const maxLeads =
      tenant.maxLeads ||
      tenant.planId?.maxLeads ||
      null;
    if (maxLeads) {
      const count = await listLeads({
        page: 1,
        limit: 1,
        tenantId: tenant._id,
      });
      if (count.total >= maxLeads) {
        return NextResponse.json(
          { error: "Lead limit reached for this tenant." },
          { status: 403 }
        );
      }
    }

    const result = await createLead({
      ...data,
      tenantId: tenant._id,
      tenantBrand,
    });

    if (!result.created) {
      return NextResponse.json(
        {
          data: result.lead,
          created: false,
          emailSent: false,
          message: "Ebook already sent",
        },
        { status: 200 }
      );
    }

    let emailSent = false;
    let emailError;

    try {
      if (!result.lead?.emailSentAt) {
        await sendEbookEmail(result.lead.email, result.lead.name, {
          locale: result.lead.locale || "en",
          brand: result.lead.tenantBrand || tenantBrand,
        });
        await markLeadEmailSent(result.lead._id);
        emailSent = true;
      }
    } catch (error) {
      emailError = "Email delivery failed.";
    }

    await incrementUsage(tenant._id, {
      leadsCreated: result.created ? 1 : 0,
      emailsSent: emailSent ? 1 : 0,
    });

    return NextResponse.json(
      {
        data: result.lead,
        created: true,
        emailSent,
        emailError,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error?.name === "ValidationError"
        ? "Invalid lead data."
        : "Failed to create lead.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
