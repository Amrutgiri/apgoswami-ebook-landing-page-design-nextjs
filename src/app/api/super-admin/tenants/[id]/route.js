import { NextResponse } from "next/server";
import { verifySuperAdmin } from "@/lib/superAdminAuth";
import { Tenant } from "@/models/Tenant";

export async function PATCH(request, { params }) {
  const auth = await verifySuperAdmin(request);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const tenant = await Tenant.findByIdAndUpdate(
      params.id,
      {
        $set: {
          ...body,
          billingStatus: body?.billingStatus,
          maxLeads: body?.maxLeads,
          featureLimits: body?.featureLimits,
        },
      },
      { new: true }
    ).lean();

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    return NextResponse.json({ data: tenant });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update tenant." },
      { status: 500 }
    );
  }
}
