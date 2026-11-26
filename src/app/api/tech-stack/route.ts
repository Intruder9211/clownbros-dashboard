import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCorsHeaders, requireAdmin } from "@/lib/security";
import { parseJsonBody, techStackCreateSchema } from "@/lib/validation";

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req, "GET, OPTIONS"),
  });
}

export async function GET(req: Request) {
  try {
    const items = await prisma.techStackItem.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(items, {
      headers: getCorsHeaders(req, "GET, OPTIONS"),
    });
  } catch (error) {
    console.error("GET /api/tech-stack error:", error);
    return NextResponse.json({ error: "Failed to fetch tech stack" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN", "EDITOR"]);
  if (!auth.ok) return auth.response;

  try {
    const parsed = await parseJsonBody(req, techStackCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const item = await prisma.techStackItem.create({
      data: {
        name: d.name,
        category: d.category || "frontend",
        description: d.description || "",
        order: d.order ?? 0,
        isActive: d.isActive ?? true,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/tech-stack error:", error);
    return NextResponse.json({ error: "Failed to create tech stack item" }, { status: 500 });
  }
}
