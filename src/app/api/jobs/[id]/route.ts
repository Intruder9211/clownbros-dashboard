import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getCorsHeaders, logSecurityEvent, requireAdmin } from "@/lib/security";
import { jobUpdateSchema, parseJsonBody } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req, "GET, OPTIONS"),
  });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Only include applicant PII if caller is a verified admin in DB
    const session = await getSessionUser();
    let isVerifiedAdmin = false;
    if (session) {
      const dbUser = await prisma.adminUser.findUnique({
        where: { id: session.id },
        select: { id: true },
      });
      isVerifiedAdmin = Boolean(dbUser);
    }

    const job = await prisma.job.findUnique({
      where: { id },
      include: isVerifiedAdmin
        ? {
            JobApplication: {
              orderBy: { createdAt: "desc" },
            },
          }
        : undefined,
    });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json(job, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        ...(!isVerifiedAdmin ? getCorsHeaders(req, "GET, OPTIONS") : {}),
      },
    });
  } catch (error) {
    console.error("GET /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch job" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const parsed = await parseJsonBody(req, jobUpdateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const updated = await prisma.job.update({
      where: { id },
      data: {
        ...(d.title !== undefined && { title: d.title }),
        ...(d.slug !== undefined && {
          slug: d.slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-"),
        }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.type !== undefined && { type: d.type }),
        ...(d.rate !== undefined && { rate: d.rate }),
        ...(d.location !== undefined && { location: d.location }),
        ...(d.skills !== undefined && { skills: d.skills }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.responsibilities !== undefined && { responsibilities: d.responsibilities }),
        ...(d.requirements !== undefined && { requirements: d.requirements }),
        ...(d.featured !== undefined && { featured: d.featured }),
        ...(d.isActive !== undefined && { isActive: d.isActive }),
        ...(d.order !== undefined && { order: d.order }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to update job" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    await prisma.job.delete({ where: { id } });
    logSecurityEvent("JOB_DELETED", { userId: auth.user.id, jobId: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete job" }, { status: 500 });
  }
}
