import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logSecurityEvent, requireAdmin } from "@/lib/security";
import { ecosystemUpdateSchema, parseJsonBody } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const item = await prisma.ecosystemItem.findUnique({ where: { id } });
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
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const parsed = await parseJsonBody(req, ecosystemUpdateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const updated = await prisma.ecosystemItem.update({
      where: { id },
      data: {
        ...(d.title !== undefined && { title: d.title }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.tagline !== undefined && { tagline: d.tagline }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.logoUrl !== undefined && { logoUrl: d.logoUrl || null }),
        ...(d.websiteUrl !== undefined && { websiteUrl: d.websiteUrl || null }),
        ...(d.metrics !== undefined && { metrics: d.metrics }),
        ...(d.featured !== undefined && { featured: d.featured }),
        ...(d.isActive !== undefined && { isActive: d.isActive }),
        ...(d.order !== undefined && { order: d.order }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/ecosystem/[id] error:", error);
    return NextResponse.json({ error: "Failed to update ecosystem item" }, { status: 500 });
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
    await prisma.ecosystemItem.delete({ where: { id } });
    logSecurityEvent("ECOSYSTEM_DELETED", { userId: auth.user.id, ecosystemId: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/ecosystem/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete ecosystem item" }, { status: 500 });
  }
}
