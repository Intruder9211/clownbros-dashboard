import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DEFAULT_ALLOWED_ORIGINS = [
  "https://clownbros.vercel.app",
  "https://clownbros.com",
  "https://www.clownbros.com",
  "http://localhost:3000",
  "http://localhost:3001",
];

export function getAllowedOrigins(): string[] {
  const envOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const combined = new Set([...DEFAULT_ALLOWED_ORIGINS, ...envOrigins]);
  if (siteUrl) combined.add(siteUrl);
  return Array.from(combined);
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function getCorsHeaders(
  req: Request,
  methods = "GET, POST, OPTIONS"
): Record<string, string> {
  const origin = req.headers.get("origin");
  const allowed = getAllowedOrigins();
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };
  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

/**
 * Protects cookie-authenticated state-changing requests against CSRF by verifying
 * that the Origin (or Referer) matches the request Host or an explicit trusted origin.
 */
export function verifyCsrfOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const host = req.headers.get("host");

  if (!origin && !referer) {
    // Non-browser API clients without Origin/Referer still require a valid HttpOnly JWT cookie.
    return true;
  }

  let sourceOrigin = origin;
  if (!sourceOrigin && referer) {
    try {
      sourceOrigin = new URL(referer).origin;
    } catch {
      return false;
    }
  }

  if (!sourceOrigin) return false;

  try {
    const parsed = new URL(sourceOrigin);
    if (host && parsed.host === host) {
      return true;
    }
  } catch {
    return false;
  }

  return getAllowedOrigins().includes(sourceOrigin);
}

export type AdminAuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse };

/**
 * Server-side authentication + RBAC authorization + CSRF check for admin API routes.
 */
export async function requireAdmin(
  req: Request,
  allowedRoles: SessionUser["role"][] = ["SUPERADMIN", "ADMIN", "EDITOR"]
): Promise<AdminAuthResult> {
  if (!verifyCsrfOrigin(req)) {
    logSecurityEvent("CSRF_ORIGIN_BLOCKED", {
      ip: getClientIp(req),
      path: new URL(req.url).pathname,
      origin: req.headers.get("origin"),
    });
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 }),
    };
  }

  const session = await getSessionUser();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  // Re-verify user exists and fetch authoritative role from DB
  const dbUser = await prisma.adminUser.findUnique({
    where: { id: session.id },
    select: { id: true, email: true, name: true, role: true },
  });

  if (!dbUser) {
    logSecurityEvent("REVOKED_OR_MISSING_ADMIN_SESSION", {
      userId: session.id,
      ip: getClientIp(req),
    });
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!allowedRoles.includes(dbUser.role)) {
    logSecurityEvent("RBAC_FORBIDDEN", {
      userId: dbUser.id,
      role: dbUser.role,
      requiredRoles: allowedRoles,
      path: new URL(req.url).pathname,
    });
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden: insufficient permissions" }, { status: 403 }),
    };
  }

  return {
    ok: true,
    user: {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name || "Admin",
      role: dbUser.role,
    },
  };
}

export function logSecurityEvent(
  event: string,
  meta: Record<string, unknown> = {}
): void {
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (/password|token|secret|cookie|authorization/i.test(k)) continue;
    sanitized[k] = v;
  }
  console.info(
    JSON.stringify({
      type: "SECURITY_EVENT",
      event,
      timestamp: new Date().toISOString(),
      ...sanitized,
    })
  );
}
