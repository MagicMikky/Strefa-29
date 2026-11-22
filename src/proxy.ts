import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((cookie) => cookie.name === "better-auth.session_token" || cookie.name === "__Secure-better-auth.session_token");
}

export function proxy(request: NextRequest) {
  const original = request.nextUrl.pathname;
  const english = original === "/en" || original.startsWith("/en/");
  const pathname = english ? original.slice(3) || "/" : original;
  // Never expose API or staff endpoints through a translated alias.
  if (english && /^\/(?:panel|api|_next|dokumenty|gallery)(?:\/|$)/.test(pathname)) {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.host = request.headers.get("host") ?? target.host;
    return NextResponse.redirect(target);
  }
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-strefa-locale", english ? "en" : "pl");
  requestHeaders.set("x-strefa-pathname", pathname);
  let response = NextResponse.next({ request: { headers: requestHeaders } });
  const panel = pathname === "/panel" || pathname.startsWith("/panel/");
  const account = pathname === "/konto" || pathname.startsWith("/konto/");
  if (panel && !pathname.startsWith("/panel/logowanie") && !hasSessionCookie(request)) {
    response = NextResponse.redirect(new URL("/panel/logowanie", request.url));
  }
  if (panel || account) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  response.headers.set("Content-Language", english ? "en" : "pl");
  return response;
}

export const config = { matcher: ["/((?!api(?:/|$)|_next(?:/|$)|.*\\.).*)"] };
