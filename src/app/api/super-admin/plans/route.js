import { NextResponse } from "next/server";
import { verifySuperAdmin } from "@/lib/superAdminAuth";
import { Plan } from "@/models/Plan";

export async function GET(request) {
  const auth = await verifySuperAdmin(request);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const plans = await Plan.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ data: plans });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load plans." },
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
    const plan = await Plan.create({
      name: body?.name,
      price: body?.price,
      interval: body?.interval || "monthly",
      planType: body?.planType || "starter",
      maxLeads: body?.maxLeads ?? 1000,
      featureLimits: body?.featureLimits || {},
      active: body?.active ?? true,
    });
    return NextResponse.json({ data: plan });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create plan." },
      { status: 500 }
    );
  }
}
