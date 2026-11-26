import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logSecurityEvent, requireAdmin } from "@/lib/security";
import { parseJsonBody, serviceUpdateSchema } from "@/lib/validation";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    return NextResponse.json(service);
  } catch (error) {
    console.error("GET /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch service" }, { status: 500 });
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
    const parsed = await parseJsonBody(req, serviceUpdateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(d.title !== undefined && { title: d.title }),
        ...(d.slug !== undefined && {
          slug: d.slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-"),
        }),
        ...(d.num !== undefined && { num: d.num }),
        ...(d.summary !== undefined && { summary: d.summary }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.capabilities !== undefined && { capabilities: d.capabilities }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.iconName !== undefined && { iconName: d.iconName }),
        ...(d.featured !== undefined && { featured: d.featured }),
        ...(d.isActive !== undefined && { isActive: d.isActive }),
        ...(d.order !== undefined && { order: d.order }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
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
    await prisma.service.delete({ where: { id } });
    logSecurityEvent("SERVICE_DELETED", { userId: auth.user.id, serviceId: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 });
  }
}
