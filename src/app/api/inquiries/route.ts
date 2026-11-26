import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, getCorsHeaders, requireAdmin } from "@/lib/security";
import { inquiryCreateSchema, parseJsonBody } from "@/lib/validation";

const VALID_STATUSES = ["NEW", "IN_REVIEW", "CONTACTED", "ARCHIVED"] as const;

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req, "POST, OPTIONS"),
  });
}

export async function GET(req: Request) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const validStatus =
      status && VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])
        ? (status as (typeof VALID_STATUSES)[number])
        : undefined;

    const inquiries = await prisma.inquiry.findMany({
      where: validStatus ? { status: validStatus } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json(inquiries);
  } catch (error) {
    console.error("GET /api/inquiries error:", error);
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const cors = getCorsHeaders(req, "POST, OPTIONS");

  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`inquiries:post:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: { ...cors, "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const parsed = await parseJsonBody(req, inquiryCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const inquiry = await prisma.inquiry.create({
      data: {
        name: d.name,
        email: d.email.toLowerCase(),
        company: d.company || null,
        phone: d.phone || null,
        budget: d.budget || null,
        serviceNeeded: d.serviceNeeded || null,
        message: d.message,
        status: "NEW",
      },
    });

    return NextResponse.json(inquiry, { status: 201, headers: cors });
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to submit inquiry" },
      { status: 500, headers: cors }
    );
  }
}
