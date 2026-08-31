import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const inquiries = await prisma.inquiry.findMany({
      where: {
        ...(status && status !== "ALL" ? { status: status as any } : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(inquiries, { headers: corsHeaders });
  } catch (error) {
    console.error("GET /api/inquiries error:", error);
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, company, phone, budget, serviceNeeded, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required" },
        { status: 400, headers: corsHeaders }
      );
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name,
        email: email.toLowerCase().trim(),
        company: company || null,
        phone: phone || null,
        budget: budget || null,
        serviceNeeded: serviceNeeded || null,
        message,
        status: "NEW",
      },
    });

    return NextResponse.json(inquiry, { status: 201, headers: corsHeaders });
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500, headers: corsHeaders });
  }
}
