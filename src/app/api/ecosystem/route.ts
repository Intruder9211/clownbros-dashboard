import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const items = await prisma.ecosystemItem.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(items, {
      headers: {
        "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("GET /api/ecosystem error:", error);
    return NextResponse.json({ error: "Failed to fetch ecosystem items" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, category, tagline, description, logoUrl, websiteUrl, metrics, featured, isActive, order } = body;

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
    }

    const item = await prisma.ecosystemItem.create({
      data: {
        title,
        category: category || "Internal Engine",
        tagline: tagline || null,
        description,
        logoUrl: logoUrl || null,
        websiteUrl: websiteUrl || null,
        metrics: metrics || null,
        featured: Boolean(featured),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        order: Number(order) || 0,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/ecosystem error:", error);
    return NextResponse.json({ error: "Failed to create ecosystem item" }, { status: 500 });
  }
}
