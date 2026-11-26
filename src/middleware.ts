import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose/jwt/verify";
import { JWT_AUDIENCE, JWT_ISSUER } from "@/lib/auth";
import { getCorsHeaders } from "@/lib/security";

function getMiddlewareJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

function applySecurityHeaders(response: NextResponse, isAdminSurface: boolean): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()"
  );
  response.headers.set("X-DNS-Prefetch-Control", "off");
  const isProd = process.env.NODE_ENV === "production";
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      isProd
        ? "script-src 'self' 'unsafe-inline'"
        : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  );
  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }
  if (isAdminSurface) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // Handle CORS preflight requests with explicit origin allowlist
  if (method === "OPTIONS") {
    return applySecurityHeaders(
      new NextResponse(null, {
        status: 204,
        headers: getCorsHeaders(request, "GET, POST, PUT, DELETE, OPTIONS, PATCH"),
      }),
      false
    );
  }

  // Allow static assets, next internal files, and public auth/health endpoints
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/icon") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".ico") ||
    pathname.endsWith(".png") ||
    pathname.startsWith("/api/auth/login") ||
    pathname.startsWith("/api/auth/logout") ||
    pathname.startsWith("/api/health")
  ) {
    return applySecurityHeaders(NextResponse.next(), false);
  }

  // Public API endpoints for external website (Careers board, Services, Ecosystem, Inquiry/Application form)
  const isPublicApi =
    (method === "GET" &&
      (pathname.startsWith("/api/jobs") ||
        pathname.startsWith("/api/services") ||
        pathname.startsWith("/api/ecosystem") ||
        pathname.startsWith("/api/settings") ||
        pathname.startsWith("/api/tech-stack"))) ||
    (method === "POST" &&
      (pathname === "/api/applications" || pathname === "/api/inquiries"));

  if (isPublicApi) {
    const response = NextResponse.next();
    const cors = getCorsHeaders(request, "GET, POST, OPTIONS");
    for (const [k, v] of Object.entries(cors)) {
      response.headers.set(k, v);
    }
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    return applySecurityHeaders(response, false);
  }

  // Verify JWT session cookie for internal / admin operations (fail closed if JWT_SECRET invalid)
  const secret = getMiddlewareJwtSecret();
  const token = request.cookies.get("cb_matrix_session")?.value;
  let isAuthenticated = false;

  if (token && secret) {
    try {
      await jwtVerify(token, secret, {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      });
      isAuthenticated = true;
    } catch {
      isAuthenticated = false;
    }
  }

  // If on login page and authenticated, redirect to dashboard root
  if (pathname === "/login") {
    if (isAuthenticated) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/", request.url)),
        true
      );
    }
    return applySecurityHeaders(NextResponse.next(), true);
  }

  // Protect all internal dashboard pages and administrative API endpoints
  if (!isAuthenticated) {
    if (pathname.startsWith("/api/")) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Unauthorized access. Admin authentication required." },
          { status: 401 }
        ),
        true
      );
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return applySecurityHeaders(NextResponse.redirect(loginUrl), true);
  }

  return applySecurityHeaders(NextResponse.next(), true);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|favicon.svg|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
