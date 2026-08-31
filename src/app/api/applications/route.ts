import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    const status = searchParams.get("status");

    const applications = await prisma.jobApplication.findMany({
      where: {
        ...(jobId && { jobId }),
        ...(status && { status: status as any }),
      },
      include: {
        Job: {
          select: {
            title: true,
            category: true,
            slug: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      jobId,
      applicantName,
      applicantEmail,
      phone,
      portfolioUrl,
      linkedinUrl,
      resumeUrl,
      coverLetter,
    } = body;

    if (!jobId || !applicantName || !applicantEmail) {
      return NextResponse.json(
        { error: "jobId, applicantName, and applicantEmail are required" },
        { status: 400 }
      );
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId,
        applicantName,
        applicantEmail,
        phone: phone || null,
        portfolioUrl: portfolioUrl || null,
        linkedinUrl: linkedinUrl || null,
        resumeUrl: resumeUrl || null,
        coverLetter: coverLetter || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("POST /api/applications error:", error);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}
