import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { Tenant } from "@/models/Tenant";

function normalizeHost(rawHost) {
  if (!rawHost) return "";
  const host = rawHost.toLowerCase();
  if (host.startsWith("www.")) {
    return host.slice(4);
  }
  return host.split(":")[0];
}

function isLocalhost(host) {
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".localhost")
  );
}

function getSubdomain(host) {
  if (!host || isLocalhost(host)) return null;
  const parts = host.split(".");
  if (parts.length < 3) return null;
  return parts[0];
}

export async function getTenantByHost(rawHost) {
  const host = normalizeHost(rawHost);
  if (!host) return null;

  await connectToDatabase();

  const domainMatch = await Tenant.findOne({ domain: host }).lean();
  if (domainMatch) return domainMatch;

  const subdomain = getSubdomain(host);
  if (subdomain) {
    return Tenant.findOne({ slug: subdomain }).lean();
  }

  return null;
}

export async function getTenantFromHeaders() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  return getTenantByHost(host);
}

export async function getTenantWithPlanByHost(rawHost) {
  const host = normalizeHost(rawHost);
  if (!host) return null;

  await connectToDatabase();

  const domainMatch = await Tenant.findOne({ domain: host })
    .populate("planId")
    .lean();
  if (domainMatch) return domainMatch;

  const subdomain = getSubdomain(host);
  if (subdomain) {
    return Tenant.findOne({ slug: subdomain }).populate("planId").lean();
  }

  return null;
}

export function mapTenantToBrand(tenant) {
  if (!tenant) return null;
  return {
    name: tenant.name,
    logo: tenant.logo,
    primaryColor: tenant.primaryColor,
    supportEmail: tenant.emailConfig?.replyTo || tenant.emailConfig?.fromEmail,
    senderEmail: tenant.emailConfig?.fromEmail,
    senderName: tenant.emailConfig?.fromName || tenant.name,
  };
}
