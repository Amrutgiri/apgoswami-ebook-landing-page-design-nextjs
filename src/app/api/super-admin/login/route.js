import { NextResponse } from "next/server";
import crypto from "crypto";
import { SignJWT } from "jose";
import { env } from "@/config/env";

function timingSafeMatch(a, b) {
  const aBuffer = Buffer.from(a || "");
  const bBuffer = Buffer.from(b || "");
  if (aBuffer.length !== bBuffer.length) return false;
  return crypto.timingSafeEqual(aBuffer, bBuffer);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password =
      typeof body?.password === "string" ? body.password.trim() : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (!env.SUPER_ADMIN_EMAIL || !env.SUPER_ADMIN_PASSWORD || !env.SUPER_ADMIN_JWT_SECRET) {
      return NextResponse.json(
        { error: "Super admin auth is not configured." },
        { status: 500 }
      );
    }

    const emailOk = timingSafeMatch(email, env.SUPER_ADMIN_EMAIL);
    const passwordOk = timingSafeMatch(password, env.SUPER_ADMIN_PASSWORD);

    if (!emailOk || !passwordOk) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const secret = new TextEncoder().encode(env.SUPER_ADMIN_JWT_SECRET);
    const token = await new SignJWT({ role: "super-admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(env.SUPER_ADMIN_EMAIL)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secret);

    const response = NextResponse.json({ success: true });
    response.cookies.set("super_admin_session", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: "Unable to authenticate." },
      { status: 500 }
    );
  }
}
