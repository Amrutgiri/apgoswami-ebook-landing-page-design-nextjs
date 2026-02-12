import { NextResponse } from "next/server";
import { verifySuperAdmin } from "@/lib/superAdminAuth";
import { Plan } from "@/models/Plan";

export async function PATCH(request, { params }) {
  const auth = await verifySuperAdmin(request);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const plan = await Plan.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true }
    ).lean();

    if (!plan) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    return NextResponse.json({ data: plan });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update plan." },
      { status: 500 }
    );
  }
}
