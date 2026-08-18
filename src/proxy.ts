import { NextRequest, NextResponse } from "next/server";
import { getAuthConfig, isAuthDisabled } from "@/lib/auth/config";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

const PUBLIC_PATHS = ["/login", "/api/health"];

export async function proxy(request: NextRequest) {
  if (
    isAuthDisabled() ||
    PUBLIC_PATHS.some((path) => request.nextUrl.pathname.startsWith(path))
  ) {
    return NextResponse.next();
  }

  const config = getAuthConfig();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const authenticated =
    config && token
      ? await verifySessionToken(config.sessionSecret, token)
      : false;

  if (authenticated) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
