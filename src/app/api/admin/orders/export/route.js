import { NextResponse } from "next/server";
import { exportOrders } from "@/services/orderService";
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

    const orders = await exportOrders(tenant._id);
    const header = [
      "Name",
      "Email",
      "Amount",
      "Status",
      "Order ID",
      "Payment ID",
      "Created At",
    ];
    const rows = orders.map((order) => [
      toCsvValue(order.name),
      toCsvValue(order.email),
      toCsvValue(order.amount),
      toCsvValue(order.status),
      toCsvValue(order.razorpayOrderId),
      toCsvValue(order.razorpayPaymentId || ""),
      toCsvValue(order.createdAt ? new Date(order.createdAt).toISOString() : ""),
    ]);

    const csv = [header.join(","), ...rows.map((row) => row.join(","))].join(
      "\n"
    );

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=\"orders.csv\"",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to export orders." },
      { status: 500 }
    );
  }
}
