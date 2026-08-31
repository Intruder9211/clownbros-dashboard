import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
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
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title,
      slug,
      category,
      type,
      rate,
      location,
      skills,
      description,
      responsibilities,
      requirements,
      featured,
      isActive,
      order,
    } = body;

    if (!title || !slug) {
      return NextResponse.json({ error: "Title and slug are required" }, { status: 400 });
    }

    const job = await prisma.job.create({
      data: {
        title,
        slug: slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-"),
        category: category || "Engineering",
        type: type || "Full-Time",
        rate: rate || "$120 - $180 / hr",
        location: location || "Remote Global",
        skills: Array.isArray(skills) ? skills : [],
        description: description || "",
        responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
        requirements: Array.isArray(requirements) ? requirements : [],
        featured: Boolean(featured),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        order: Number(order) || 0,
      },
    });

    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error("POST /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}
