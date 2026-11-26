import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, getCorsHeaders, requireAdmin } from "@/lib/security";
import { applicationCreateSchema, parseJsonBody } from "@/lib/validation";

const VALID_APP_STATUSES = [
  "PENDING",
  "REVIEWING",
  "SHORTLISTED",
  "REJECTED",
  "HIRED",
] as const;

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
    const jobId = searchParams.get("jobId")?.trim() || undefined;
    const status = searchParams.get("status");
    const validStatus =
      status && VALID_APP_STATUSES.includes(status as (typeof VALID_APP_STATUSES)[number])
        ? (status as (typeof VALID_APP_STATUSES)[number])
        : undefined;

    const applications = await prisma.jobApplication.findMany({
      where: {
        ...(jobId && { jobId }),
        ...(validStatus && { status: validStatus }),
      },
      include: {
        Job: {
          select: {
            title: true,
            category: true,
            slug: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const cors = getCorsHeaders(req, "POST, OPTIONS");

  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`applications:post:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: { ...cors, "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const parsed = await parseJsonBody(req, applicationCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const job = await prisma.job.findFirst({
      where: { id: d.jobId, isActive: true },
      select: { id: true },
    });
    if (!job) {
      return NextResponse.json(
        { error: "Selected job posting is not available" },
        { status: 400, headers: cors }
      );
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId: d.jobId,
        applicantName: d.applicantName,
        applicantEmail: d.applicantEmail.toLowerCase(),
        phone: d.phone || null,
        portfolioUrl: d.portfolioUrl || null,
        linkedinUrl: d.linkedinUrl || null,
        resumeUrl: d.resumeUrl || null,
        coverLetter: d.coverLetter || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(application, { status: 201, headers: cors });
  } catch (error) {
    console.error("POST /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500, headers: cors }
    );
  }
}
