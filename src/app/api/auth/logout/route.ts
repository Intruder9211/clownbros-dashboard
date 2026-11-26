import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, getSessionUser } from "@/lib/auth";
import { getClientIp, logSecurityEvent, verifyCsrfOrigin } from "@/lib/security";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
  }

  const user = await getSessionUser();
  const cookieStore = await cookies();
  cookieStore.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });

  if (user) {
    logSecurityEvent("LOGOUT", { userId: user.id, ip: getClientIp(req) });
  }

  return NextResponse.json({ success: true });
}
