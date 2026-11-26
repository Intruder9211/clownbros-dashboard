import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCorsHeaders, requireAdmin } from "@/lib/security";
import { parseJsonBody, serviceCreateSchema } from "@/lib/validation";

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
    const services = await prisma.service.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(services, {
      headers: {
        "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30",
        ...getCorsHeaders(req, "GET, OPTIONS"),
      },
    });
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const parsed = await parseJsonBody(req, serviceCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const service = await prisma.service.create({
      data: {
        title: d.title,
        slug: d.slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-"),
        num: d.num || "01",
        summary: d.summary || "",
        description: d.description || "",
        capabilities: d.capabilities || [],
        category: d.category || "Engineering",
        iconName: d.iconName || null,
        featured: d.featured ?? false,
        isActive: d.isActive ?? true,
        order: d.order ?? 0,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("POST /api/services error:", error);
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}
