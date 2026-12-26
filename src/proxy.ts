import { NextResponse, type NextRequest } from "next/server";
import { getCookieCache, getSessionCookie } from "better-auth/cookies";

/**
 * Route protection (Next 16 proxy). Checks only the session cookie here;
 * role and seller-status enforcement happen in server components and the API.
 * `/become-a-seller` is public on live (its landing page explains selling and
 * links into sign-up or the application form).
 */
const PROTECTED_PREFIXES = ["/dashboard", "/checkout", "/orders", "/wishlist", "/sell"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!isProtected) return NextResponse.next();

  const cached = await getCookieCache(request, {
    secret: process.env.BETTER_AUTH_SECRET,
    strategy: "jwt",
  });
  const hasSession = Boolean(cached) || Boolean(getSessionCookie(request));

  if (!hasSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirectTo", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/wishlist/:path*",
    "/sell/:path*",
  ],
};
