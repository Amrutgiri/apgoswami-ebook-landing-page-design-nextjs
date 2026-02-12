import { NextResponse } from "next/server";
import { processLeadFollowUps, processOrderFollowUps } from "@/services/followUpService";
import { env } from "@/config/env";
import { getTenantByHost } from "@/lib/tenant";

export async function POST(request) {
  const secret = request.headers.get("x-cron-secret");
  if (!env.CRON_SECRET || secret !== env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const tenant = await getTenantByHost(host);
    if (!tenant?._id) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    const [leadResult, orderResult] = await Promise.all([
      processLeadFollowUps(tenant._id),
      processOrderFollowUps(tenant._id),
    ]);

    return NextResponse.json({
      success: true,
      leads: leadResult,
      orders: orderResult,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Follow-up processing failed." },
      { status: 500 }
    );
  }
}
