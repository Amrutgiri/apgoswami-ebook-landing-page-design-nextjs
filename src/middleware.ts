import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const ADMIN_LOGIN_PATH = "/admin/login";
const SUPER_ADMIN_LOGIN_PATH = "/super-admin/login";
const LOCALES = ["en", "gu"];
const DEFAULT_LOCALE = "en";

async function isValidToken(token: string | undefined, secretValue?: string) {
  if (!token || !secretValue) return false;

  try {
    const secret = new TextEncoder().encode(secretValue);
    await jwtVerify(token, secret);
    return true;
  } catch (error) {
    return false;
  }
}

function getPreferredLocale(request: NextRequest) {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && LOCALES.includes(cookieLocale)) {
    return cookieLocale;
  }

  const acceptLanguage = request.headers.get("accept-language");
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const normalized = acceptLanguage
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase())
    .filter(Boolean);

  for (const lang of normalized) {
    const base = lang.split("-")[0];
    if (LOCALES.includes(base)) {
      return base;
    }
  }

  return DEFAULT_LOCALE;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname === ADMIN_LOGIN_PATH) {
      return NextResponse.next();
    }

    const token = request.cookies.get("admin_session")?.value;
    const valid = await isValidToken(token, process.env.ADMIN_JWT_SECRET);

    if (valid) {
      return NextResponse.next();
    }

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = ADMIN_LOGIN_PATH;
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/super-admin")) {
    if (pathname === SUPER_ADMIN_LOGIN_PATH) {
      return NextResponse.next();
    }

    const token = request.cookies.get("super_admin_session")?.value;
    const valid = await isValidToken(token, process.env.SUPER_ADMIN_JWT_SECRET);

    if (valid) {
      return NextResponse.next();
    }

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = SUPER_ADMIN_LOGIN_PATH;
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/") {
    const locale = getPreferredLocale(request);
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/${locale}`;
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*", "/super-admin/:path*"],
};
