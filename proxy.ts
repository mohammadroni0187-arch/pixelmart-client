import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route guard for PixelMart's private areas.
 *
 * Signed-out visitors are redirected to /login (carrying a `redirect` param
 * so they land back where they intended) BEFORE the private page is rendered,
 * which removes the content flash and the "flash of login form" that pure
 * client-side guarding causes on a hard refresh.
 *
 * Signed-in users are never redirected here: the guard only looks for the
 * Better Auth session cookie and never decodes or trusts it. The cookie's
 * validity is still verified by `DashboardShell` (`authClient.useSession()`)
 * and, authoritatively, by every backend route via `authenticate`/`authorize`.
 * A stale or forged cookie therefore reaches the page and fails there, instead
 * of bouncing a real user back to /login on reload.
 *
 * NOTE: `middleware.ts` is deprecated in this Next.js version — the file
 * convention is `proxy.ts` and the exported function is `proxy`.
 */

/** Private areas that require a signed-in session. */
const PRIVATE_PREFIXES = [
  "/buyer",
  "/seller",
  "/admin",
  "/cart",
  "/checkout",
  "/orders",
  "/profile",
  "/dashboard",
] as const;

/**
 * Better Auth's session cookie names: the plain name over http:// and the
 * `__Secure-` prefixed name it switches to automatically over https://.
 */
const SESSION_COOKIES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isPrivatePath(pathname)) {
    return NextResponse.next();
  }

  const signedIn = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (signedIn) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", `${pathname}${search}`);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/buyer/:path*",
    "/seller/:path*",
    "/admin/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/dashboard/:path*",
  ],
};
