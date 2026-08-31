import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await prisma.ecosystemItem.findUnique({
      where: { id },
    });
    if (!item) {
      return NextResponse.json({ error: "Ecosystem item not found" }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error("GET /api/ecosystem/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch ecosystem item" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { title, category, tagline, description, logoUrl, websiteUrl, metrics, featured, isActive, order } = body;

    const updated = await prisma.ecosystemItem.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(category !== undefined && { category }),
        ...(tagline !== undefined && { tagline }),
        ...(description !== undefined && { description }),
        ...(logoUrl !== undefined && { logoUrl }),
        ...(websiteUrl !== undefined && { websiteUrl }),
        ...(metrics !== undefined && { metrics }),
        ...(featured !== undefined && { featured: Boolean(featured) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(order !== undefined && { order: Number(order) }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/ecosystem/[id] error:", error);
    return NextResponse.json({ error: "Failed to update ecosystem item" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.ecosystemItem.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/ecosystem/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete ecosystem item" }, { status: 500 });
  }
}
