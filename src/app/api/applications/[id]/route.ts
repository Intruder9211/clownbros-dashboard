import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logSecurityEvent, requireAdmin } from "@/lib/security";
import { applicationUpdateSchema, parseJsonBody } from "@/lib/validation";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    const parsed = await parseJsonBody(req, applicationUpdateSchema);
    if (!parsed.ok) return parsed.response;

    const { status, notes } = parsed.data;
    const updated = await prisma.jobApplication.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(notes !== undefined && { notes }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/applications/[id] error:", error);
    return NextResponse.json({ error: "Failed to update application status" }, { status: 500 });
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
    await prisma.jobApplication.delete({ where: { id } });
    logSecurityEvent("APPLICATION_DELETED", { userId: auth.user.id, applicationId: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/applications/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
  }
}
