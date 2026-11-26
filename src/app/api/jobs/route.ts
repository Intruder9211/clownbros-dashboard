import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCorsHeaders, logSecurityEvent, requireAdmin } from "@/lib/security";
import { jobCreateSchema, parseJsonBody } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req, "GET, OPTIONS"),
  });
}

export async function GET(req: Request) {
  try {
    const jobs = await prisma.job.findMany({
      orderBy: { order: "asc" },
      include: {
        _count: {
          select: { JobApplication: true },
        },
      },
    });
    return NextResponse.json(jobs, {
      headers: {
        "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30",
        ...getCorsHeaders(req, "GET, OPTIONS"),
      },
    });
  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const parsed = await parseJsonBody(req, jobCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const job = await prisma.job.create({
      data: {
        title: d.title,
        slug: d.slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-"),
        category: d.category || "Engineering",
        type: d.type || "Full-Time",
        rate: d.rate || "$120 - $180 / hr",
        location: d.location || "Remote Global",
        skills: d.skills || [],
        description: d.description || "",
        responsibilities: d.responsibilities || [],
        requirements: d.requirements || [],
        featured: d.featured ?? false,
        isActive: d.isActive ?? true,
        order: d.order ?? 0,
      },
    });

    logSecurityEvent("JOB_CREATED", { userId: auth.user.id, jobId: job.id });
    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error("POST /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}
