import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { resolvePublicRouteRedirect } from "./lib/routes/publicRoutes";
import { resolveSeoAliasPath } from "./lib/seo/urlAliases";
import { cityCabLandingPath } from "./lib/cityCabPaths";
import { resolveSiteSearchHref } from "./lib/siteSearch";
import { prettyPublicCabRedirect } from "./lib/mmtTrip";

const PROTECTED_PREFIXES = ["/payment", "/booking", "/my-bookings", "/admin", "/driver"];

async function readSession(request) {
  const token = request.cookies.get("cabzii_token")?.value;
  const secret = process.env.JWT_SECRET || "";
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return payload;
  } catch {
    return null;
  }
}

/** Prefix redirects: /taxi-booking/chennai → /chennai */
const SEO_PREFIX_REDIRECTS = {
  "/taxi-booking": "/cab-booking"
};

const TIRUPATI_PACKAGE_SLUG = "tirupati-balaji-darshan-tirupati";
const TIRUPATI_ROUTE_PATH = "/chennai/outstation/chennai-to-tirupati";
const RETIRED_HOLIDAY_PREFIXES = ["/holidays", "/tour-packages", "/packages"];

function retiredHolidayRedirect(pathname) {
  if (pathname === "/tour-booking") return "/";
  for (const prefix of RETIRED_HOLIDAY_PREFIXES) {
    if (pathname === prefix) return "/";
    if (pathname.startsWith(`${prefix}/`)) {
      const slug = pathname.slice(prefix.length + 1).split("/")[0];
      if (slug === TIRUPATI_PACKAGE_SLUG) return TIRUPATI_ROUTE_PATH;
      return "/";
    }
  }
  const serviceParts = pathname.split("/").filter(Boolean);
  if (serviceParts[0] === "services" && (serviceParts[1] === "tour-packages" || serviceParts[1] === "holiday-packages")) {
    return cityCabLandingPath(serviceParts[2] || "chennai");
  }
  return null;
}

function contentSecurityPolicy(nonce) {
  const isDev = process.env.NODE_ENV !== "production";
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'unsafe-eval' 'unsafe-inline'`
    : `'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com https://connect.facebook.net`;
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://api.cabzii.in https://cabzii.in https://www.cabzii.in https://images.unsplash.com https://*.tile.openstreetmap.org https://www.googletagmanager.com https://www.google-analytics.com https://www.facebook.com",
    "font-src 'self' data:",
    "connect-src 'self' https://api.cabzii.in http://localhost:8000 https://maps.googleapis.com https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests"
  ].join("; ");
}

function withCsp(response, nonce, requestHeaders) {
  const csp = contentSecurityPolicy(nonce);
  if (requestHeaders) {
    const next = NextResponse.next({ request: { headers: requestHeaders } });
    next.headers.set("Content-Security-Policy", csp);
    next.headers.set("x-nonce", nonce);
    return next;
  }
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export async function middleware(request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy(nonce));
  const response = await routeRequest(request);
  if (response.headers.get("location") || response.status === 404) {
    return withCsp(response, nonce);
  }
  return withCsp(response, nonce, requestHeaders);
}

async function routeRequest(request) {
  const { pathname } = request.nextUrl;

  // Chrome DevTools probes these URLs. Compiling not-found first in Next 14.2
  // pins next/link to the 404 chunk and blank-screens every page with
  // "Cannot read properties of undefined (reading 'call')".
  if (pathname === "/json" || pathname.startsWith("/json/")) {
    return new NextResponse(null, { status: 404 });
  }

  if (/^\/cabs\/[^/]+$/.test(pathname) && pathname !== "/cabs/passenger" && pathname !== "/cabs/results") {
    return NextResponse.redirect(new URL("/cabs", request.url), 301);
  }

  if (pathname === "/cabs/results") {
    const pretty = prettyPublicCabRedirect(request.nextUrl.searchParams);
    if (pretty) return NextResponse.redirect(new URL(pretty, request.url), 307);
  }

  const retired = retiredHolidayRedirect(pathname);
  if (retired) {
    return NextResponse.redirect(new URL(retired, request.url), 301);
  }

  if (pathname === "/search") {
    const searchHref = resolveSiteSearchHref(request.nextUrl.searchParams.get("q"));
    if (searchHref && !searchHref.startsWith("/search")) {
      return NextResponse.redirect(new URL(searchHref, request.url));
    }
  }

  if (pathname !== pathname.toLowerCase() && !pathname.startsWith("/api")) {
    const lower = new URL(pathname.toLowerCase(), request.url);
    lower.search = request.nextUrl.search;
    return NextResponse.redirect(lower, 301);
  }

  for (const [prefix, target] of Object.entries(SEO_PREFIX_REDIRECTS)) {
    if (pathname === prefix) {
      return NextResponse.redirect(new URL(target, request.url), 301);
    }
    if (pathname.startsWith(`${prefix}/`)) {
      const rest = pathname.slice(prefix.length).replace(/^\/+/, "");
      const city = rest.split("/")[0];
      if (prefix === "/taxi-booking" && city) {
        return NextResponse.redirect(new URL(cityCabLandingPath(city.toLowerCase()), request.url), 301);
      }
      return NextResponse.redirect(new URL(`${target}${pathname.slice(prefix.length)}`, request.url), 301);
    }
  }

  const publicRedirect = resolvePublicRouteRedirect(pathname);
  if (publicRedirect) {
    const url = new URL(publicRedirect, request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 301);
  }

  const aliasTarget = resolveSeoAliasPath(pathname);
  if (aliasTarget && aliasTarget !== pathname) {
    const url = new URL(aliasTarget, request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 301);
  }

  if (pathname === "/signin" || pathname.startsWith("/signin/")) {
    const url = new URL("/login", request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 301);
  }

  const isDriverLogin = pathname === "/driver/login";
  const isProtected = !isDriverLogin && PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!isProtected) return NextResponse.next();

  const session = await readSession(request);
  const role = String(session?.role || "");
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (role === "super_admin" || role === "vendor_admin") return NextResponse.next();
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + request.nextUrl.search);
    login.searchParams.set("role", "admin");
    return NextResponse.redirect(login);
  }
  if (pathname === "/driver" || pathname.startsWith("/driver/")) {
    if (role === "driver") return NextResponse.next();
    return NextResponse.redirect(new URL("/driver/login", request.url));
  }
  if (session) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname + request.nextUrl.search);
  login.searchParams.set("role", "customer");
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    "/payment/:path*",
    "/booking/:path*",
    "/my-bookings/:path*",
    "/taxi-booking/:path*",
    "/car-rental/:path*",
    "/cab-rental/:path*",
    "/travels/:path*",
    "/travel/:path*",
    "/travel-agency/:path*",
    "/((?!_next/static|_next/image|favicon|apple-touch|android-chrome|og-image|twitter-card|icon\\.svg|images|uploads|api|sw\\.js|ads\\.txt|llms\\.txt|\\.well-known).*)"
  ]
};
