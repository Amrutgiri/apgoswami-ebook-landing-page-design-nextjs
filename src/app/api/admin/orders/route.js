import { NextResponse } from "next/server";
import { listOrders } from "@/services/orderService";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getTenantByHost } from "@/lib/tenant";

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
    const page = searchParams.get("page");
    const limit = searchParams.get("limit");
    const result = await listOrders({ page, limit, tenantId: tenant._id });

    return NextResponse.json({
      data: result.items,
      total: result.total,
      page: result.page,
      limit: result.limit,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
