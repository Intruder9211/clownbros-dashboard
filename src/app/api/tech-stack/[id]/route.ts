import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logSecurityEvent, requireAdmin } from "@/lib/security";
import { parseJsonBody, techStackUpdateSchema } from "@/lib/validation";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const parsed = await parseJsonBody(req, techStackUpdateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const updated = await prisma.techStackItem.update({
      where: { id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.order !== undefined && { order: d.order }),
        ...(d.isActive !== undefined && { isActive: d.isActive }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/tech-stack/[id] error:", error);
    return NextResponse.json({ error: "Failed to update tech stack item" }, { status: 500 });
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
    await prisma.techStackItem.delete({ where: { id } });
    logSecurityEvent("TECH_STACK_DELETED", { userId: auth.user.id, itemId: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/tech-stack/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete tech stack item" }, { status: 500 });
  }
}
