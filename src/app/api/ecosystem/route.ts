import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCorsHeaders, requireAdmin } from "@/lib/security";
import { ecosystemCreateSchema, parseJsonBody } from "@/lib/validation";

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
    const items = await prisma.ecosystemItem.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(items, {
      headers: {
        "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30",
        ...getCorsHeaders(req, "GET, OPTIONS"),
      },
    });
  } catch (error) {
    console.error("GET /api/ecosystem error:", error);
    return NextResponse.json({ error: "Failed to fetch ecosystem items" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const parsed = await parseJsonBody(req, ecosystemCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const item = await prisma.ecosystemItem.create({
      data: {
        title: d.title,
        category: d.category || "Internal Engine",
        tagline: d.tagline || null,
        description: d.description,
        logoUrl: d.logoUrl || null,
        websiteUrl: d.websiteUrl || null,
        metrics: d.metrics || null,
        featured: d.featured ?? false,
        isActive: d.isActive ?? true,
        order: d.order ?? 0,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/ecosystem error:", error);
    return NextResponse.json({ error: "Failed to create ecosystem item" }, { status: 500 });
  }
}
