import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getTenantByHost } from "@/lib/tenant";
import { Tenant } from "@/models/Tenant";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";

export async function POST(request) {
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
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "Missing file." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const tenantFolder = path.join(
      process.cwd(),
      "public",
      "uploads",
      String(tenant._id)
    );
    await mkdir(tenantFolder, { recursive: true });
    const fileName = `${Date.now()}-${safeName}`;
    const filePath = path.join(tenantFolder, fileName);
    await writeFile(filePath, buffer);

    const publicPath = `/uploads/${tenant._id}/${fileName}`;

    const nextTenant = await Tenant.findByIdAndUpdate(
      tenant._id,
      { $set: { ebookUrl: publicPath, ebookFilePath: filePath } },
      { new: true }
    ).lean();

    return NextResponse.json({ data: nextTenant, url: publicPath });
  } catch (error) {
    return NextResponse.json(
      { error: "Upload failed." },
      { status: 500 }
    );
  }
}
