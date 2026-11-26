import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createSessionToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, logSecurityEvent, verifyCsrfOrigin } from "@/lib/security";
import { loginSchema, parseJsonBody } from "@/lib/validation";
import { cookies } from "next/headers";

// Precomputed bcrypt hash used when user is not found to mitigate timing enumeration
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKxGhu6/Z6v6nY6K3w9U1y1jE8v6G1nZ9f7eK";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
    }

    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 20, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      logSecurityEvent("LOGIN_RATE_LIMITED_IP", { ip });
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } }
      );
    }

    const parsed = await parseJsonBody(req, loginSchema, 4096);
    if (!parsed.ok) return parsed.response;

    const normalizedEmail = parsed.data.email.toLowerCase();
    const accountLimit = checkRateLimit(
      `login:acct:${ip}:${normalizedEmail}`,
      5,
      15 * 60 * 1000
    );
    if (!accountLimit.allowed) {
      logSecurityEvent("LOGIN_RATE_LIMITED_ACCOUNT", { ip, email: normalizedEmail });
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(accountLimit.retryAfterSeconds) } }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      await verifyPassword(parsed.data.password, DUMMY_BCRYPT_HASH);
      logSecurityEvent("LOGIN_FAILED_UNKNOWN_USER", { ip, email: normalizedEmail });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const isMatch = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!isMatch) {
      logSecurityEvent("LOGIN_FAILED_BAD_PASSWORD", { ip, userId: user.id });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await createSessionToken({
      id: user.id,
      email: user.email,
      name: user.name || "Admin",
      role: user.role,
    });

    const cookieStore = await cookies();
    cookieStore.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    logSecurityEvent("LOGIN_SUCCESS", { ip, userId: user.id, role: user.role });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name || "Admin",
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
