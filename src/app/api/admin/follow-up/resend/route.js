import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { resendLeadFollowUp, resendOrderFollowUp } from "@/services/followUpService";
import { getTenantByHost } from "@/lib/tenant";

export async function POST(request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const tenant = await getTenantByHost(host);
    if (!tenant?._id) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    const body = await request.json();
    const type = body?.type;
    const id = body?.id;

    if (!type || !id) {
      return NextResponse.json(
        { error: "Missing type or id." },
        { status: 400 }
      );
    }

    const result =
      type === "lead"
        ? await resendLeadFollowUp(id, tenant._id)
        : type === "order"
        ? await resendOrderFollowUp(id, tenant._id)
        : null;

    if (!result) {
      return NextResponse.json({ error: "Invalid type." }, { status: 400 });
    }

    return NextResponse.json({ success: true, result });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to resend follow-up." },
      { status: 500 }
    );
  }
}
