import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { Order } from "@/models/Order";
import { generateInvoicePDF } from "@/lib/invoice";
import { getTenantByHost } from "@/lib/tenant";

export async function GET(request) {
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

      const { searchParams } = new URL(request.url);
      const orderId = searchParams.get("orderId");
      if (!orderId) {
        return NextResponse.json({ error: "Missing orderId." }, { status: 400 });
      }

      const order = await Order.findOne({
        _id: orderId,
        tenantId: tenant._id,
      }).lean();
      if (!order) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

    const invoiceBuffer = await generateInvoicePDF(order, order.tenantBrand || {});
    const fileName = `${order.invoiceNumber || order.razorpayOrderId}.pdf`;

    return new NextResponse(invoiceBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate invoice." },
      { status: 500 }
    );
  }
}
