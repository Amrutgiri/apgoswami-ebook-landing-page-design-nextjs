import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getTenantByHost } from "@/lib/tenant";
import { Tenant } from "@/models/Tenant";

export async function GET(request) {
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

  return NextResponse.json({
    data: {
      _id: tenant._id,
      name: tenant.name,
      slug: tenant.slug,
      domain: tenant.domain,
      logo: tenant.logo,
      primaryColor: tenant.primaryColor,
      ebookTitle: tenant.ebookTitle,
      ebookPrice: tenant.ebookPrice,
      ebookAvailable: tenant.ebookAvailable,
      ebookUrl: tenant.ebookUrl,
      ebookFilePath: tenant.ebookFilePath,
    },
  });
}

export async function PATCH(request) {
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

  try {
    const body = await request.json();
    const update = {
      ebookTitle:
        typeof body?.ebookTitle === "string" ? body.ebookTitle.trim() : undefined,
      ebookPrice:
        typeof body?.ebookPrice === "number" ? body.ebookPrice : undefined,
      ebookAvailable:
        typeof body?.ebookAvailable === "boolean"
          ? body.ebookAvailable
          : undefined,
      ebookUrl:
        typeof body?.ebookUrl === "string" ? body.ebookUrl.trim() : undefined,
    };

    const nextTenant = await Tenant.findByIdAndUpdate(
      tenant._id,
      { $set: update },
      { new: true }
    ).lean();

    return NextResponse.json({ data: nextTenant });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update tenant." },
      { status: 500 }
    );
  }
}
