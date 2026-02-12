import { NextResponse } from "next/server";
import { verifySuperAdmin } from "@/lib/superAdminAuth";
import { Tenant } from "@/models/Tenant";
import { Order } from "@/models/Order";

export async function GET(request) {
  const auth = await verifySuperAdmin(request);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const tenants = await Tenant.find().lean();
    const revenue = await Order.aggregate([
      { $match: { status: "PAID" } },
      { $group: { _id: "$tenantId", total: { $sum: "$amount" } } },
    ]);

    const revenueMap = new Map(
      revenue.map((item) => [String(item._id), item.total])
    );

    const data = tenants.map((tenant) => ({
      ...tenant,
      revenue: revenueMap.get(String(tenant._id)) || 0,
    }));

    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load tenants." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await verifySuperAdmin(request);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const tenant = await Tenant.create({
      name: body?.name,
      slug: body?.slug,
      domain: body?.domain,
      logo: body?.logo,
      primaryColor: body?.primaryColor,
      ebookTitle: body?.ebookTitle,
      ebookPrice: body?.ebookPrice,
      ebookAvailable: body?.ebookAvailable ?? true,
      ebookUrl: body?.ebookUrl,
      paymentKey: body?.paymentKey,
      emailConfig: body?.emailConfig,
      planId: body?.planId,
      isActive: body?.isActive ?? true,
      billingStatus: body?.billingStatus ?? "trial",
      maxLeads: body?.maxLeads,
      featureLimits: body?.featureLimits || {},
    });

    return NextResponse.json({ data: tenant });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create tenant." },
      { status: 500 }
    );
  }
}
