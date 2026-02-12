import { jwtVerify } from "jose";
import { env } from "@/config/env";

export async function verifySuperAdmin(request) {
  const token = request.cookies.get("super_admin_session")?.value;
  if (!token || !env.SUPER_ADMIN_JWT_SECRET) return { ok: false };

  try {
    const secret = new TextEncoder().encode(env.SUPER_ADMIN_JWT_SECRET);
    const payload = await jwtVerify(token, secret);
    return { ok: true, payload };
  } catch (error) {
    return { ok: false };
  }
}
