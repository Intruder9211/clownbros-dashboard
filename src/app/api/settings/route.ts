import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCorsHeaders, logSecurityEvent, requireAdmin } from "@/lib/security";
import { parseJsonBody, settingsUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req, "GET, OPTIONS"),
  });
}

export async function GET(req: Request) {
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
        ...getCorsHeaders(req, "GET, OPTIONS"),
      },
    });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Failed to fetch company profile settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const auth = await requireAdmin(req, ["SUPERADMIN", "ADMIN"]);
  if (!auth.ok) return auth.response;

  try {
    const parsed = await parseJsonBody(req, settingsUpdateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const existing = await prisma.companyProfile.findFirst();
    const profileId = existing?.id || "clownbros-profile";

    const profile = await prisma.companyProfile.upsert({
      where: { id: profileId },
      update: {
        ...(d.companyName !== undefined && { companyName: d.companyName }),
        ...(d.tagline !== undefined && { tagline: d.tagline }),
        ...(d.primaryEmail !== undefined && { primaryEmail: d.primaryEmail }),
        ...(d.supportEmail !== undefined && { supportEmail: d.supportEmail || null }),
        ...(d.phone !== undefined && { phone: d.phone }),
        ...(d.address !== undefined && { address: d.address }),
        ...(d.instagramUrl !== undefined && { instagramUrl: d.instagramUrl || null }),
        ...(d.youtubeUrl !== undefined && { youtubeUrl: d.youtubeUrl || null }),
        ...(d.linkedinUrl !== undefined && { linkedinUrl: d.linkedinUrl || null }),
        ...(d.twitterUrl !== undefined && { twitterUrl: d.twitterUrl || null }),
        ...(d.githubUrl !== undefined && { githubUrl: d.githubUrl || null }),
        ...(d.announcementText !== undefined && { announcementText: d.announcementText }),
        ...(d.announcementActive !== undefined && { announcementActive: d.announcementActive }),
        ...(d.heroHeadline !== undefined && { heroHeadline: d.heroHeadline }),
        ...(d.heroSubheadline !== undefined && { heroSubheadline: d.heroSubheadline }),
      },
      create: {
        id: profileId,
        companyName: d.companyName || "ClownBros Digital Ltd.",
        tagline: d.tagline || "Modern Engineering & Technology Studio",
        primaryEmail: d.primaryEmail || "hello@clownbros.com",
        supportEmail: d.supportEmail || "support@clownbros.com",
        phone: d.phone || null,
        address: d.address || "Global / Remote HQ",
        instagramUrl: d.instagramUrl || null,
        youtubeUrl: d.youtubeUrl || null,
        linkedinUrl: d.linkedinUrl || null,
        twitterUrl: d.twitterUrl || null,
        githubUrl: d.githubUrl || null,
        announcementText: d.announcementText || null,
        announcementActive: d.announcementActive ?? true,
        heroHeadline: d.heroHeadline || null,
        heroSubheadline: d.heroSubheadline || null,
      },
    });

    logSecurityEvent("SETTINGS_UPDATED", { userId: auth.user.id });
    return NextResponse.json(profile);
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
