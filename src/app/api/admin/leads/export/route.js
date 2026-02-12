import { NextResponse } from "next/server";
import { exportLeads } from "@/services/leadService";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getTenantByHost } from "@/lib/tenant";

function toCsvValue(value) {
  if (value === null || value === undefined) return "";
  const stringValue = String(value).replace(/"/g, '""');
  return `"${stringValue}"`;
}

export async function GET(request) {
  try {
    const auth = await verifyAdminRequest(request);
    if (!auth.ok) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const tenant = await getTenantByHost(host);
    if (!tenant?._id) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const leads = await exportLeads({ email, tenantId: tenant._id });
    const header = ["Name", "Email", "Source", "Created At"];
    const rows = leads.map((lead) => [
      toCsvValue(lead.name),
      toCsvValue(lead.email),
      toCsvValue(lead.source),
      toCsvValue(lead.createdAt ? new Date(lead.createdAt).toISOString() : ""),
    ]);

    const csv = [header.join(","), ...rows.map((row) => row.join(","))].join(
      "\n"
    );

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=\"leads.csv\"",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to export leads." },
      { status: 500 }
    );
  }
}
