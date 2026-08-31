import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    let profile = await prisma.companyProfile.findFirst();

    if (!profile) {
      profile = await prisma.companyProfile.create({
        data: {
          id: "clownbros-profile",
          companyName: "ClownBros Digital Ltd.",
          tagline: "Modern Engineering & Technology Studio",
          primaryEmail: "hello@clownbros.com",
          announcementActive: true,
          announcementText: "EST. 2026 — MODERN ENGINEERING STUDIO",
          heroHeadline: "Engineering Digital Supremacy.",
          heroSubheadline: "We design, architect, and ship mission-critical software and luxury digital experiences.",
        },
      });
    }

    return NextResponse.json(profile, {
      headers: {
        "Cache-Control": "public, s-maxage=5, stale-while-revalidate=30",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Failed to fetch company profile settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const {
      companyName,
      tagline,
      primaryEmail,
      supportEmail,
      phone,
      address,
      instagramUrl,
      youtubeUrl,
      linkedinUrl,
      twitterUrl,
      githubUrl,
      announcementText,
      announcementActive,
      heroHeadline,
      heroSubheadline,
    } = body;

    const existing = await prisma.companyProfile.findFirst();
    const profileId = existing?.id || "clownbros-profile";

    const profile = await prisma.companyProfile.upsert({
      where: { id: profileId },
      update: {
        ...(companyName !== undefined && { companyName }),
        ...(tagline !== undefined && { tagline }),
        ...(primaryEmail !== undefined && { primaryEmail }),
        ...(supportEmail !== undefined && { supportEmail }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
        ...(instagramUrl !== undefined && { instagramUrl }),
        ...(youtubeUrl !== undefined && { youtubeUrl }),
        ...(linkedinUrl !== undefined && { linkedinUrl }),
        ...(twitterUrl !== undefined && { twitterUrl }),
        ...(githubUrl !== undefined && { githubUrl }),
        ...(announcementText !== undefined && { announcementText }),
        ...(announcementActive !== undefined && { announcementActive: Boolean(announcementActive) }),
        ...(heroHeadline !== undefined && { heroHeadline }),
        ...(heroSubheadline !== undefined && { heroSubheadline }),
      },
      create: {
        id: profileId,
        companyName: companyName || "ClownBros Digital Ltd.",
        tagline: tagline || "Modern Engineering & Technology Studio",
        primaryEmail: primaryEmail || "hello@clownbros.com",
        supportEmail: supportEmail || "singhmohit101103@gmail.com",
        phone: phone || null,
        address: address || "Global / Remote HQ",
        instagramUrl: instagramUrl || null,
        youtubeUrl: youtubeUrl || null,
        linkedinUrl: linkedinUrl || null,
        twitterUrl: twitterUrl || null,
        githubUrl: githubUrl || null,
        announcementText: announcementText || null,
        announcementActive: announcementActive !== undefined ? Boolean(announcementActive) : true,
        heroHeadline: heroHeadline || null,
        heroSubheadline: heroSubheadline || null,
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
