import { NextResponse } from "next/server";
import { z } from "zod";

const MAX_DEFAULT_BODY_BYTES = 64 * 1024; // 64 KB

/**
 * Validates that a URL uses only http: or https: (prevents javascript:, data:, vbscript: XSS).
 */
export const safeHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must use http:// or https://" }
  );

const optionalSafeUrl = z.union([safeHttpUrl, z.literal(""), z.null()]).optional();
const optionalShortText = (max = 200) =>
  z.union([z.string().trim().max(max), z.null()]).optional();

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(200),
  })
  .strict();

export const inquiryCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254),
    company: optionalShortText(150),
    phone: optionalShortText(40),
    budget: optionalShortText(80),
    serviceNeeded: optionalShortText(150),
    message: z.string().trim().min(1).max(4000),
  })
  .strict();

export const inquiryUpdateSchema = z
  .object({
    status: z.enum(["NEW", "IN_REVIEW", "CONTACTED", "ARCHIVED"]).optional(),
    internalNotes: optionalShortText(4000),
  })
  .strict();

export const applicationCreateSchema = z
  .object({
    jobId: z.string().trim().min(1).max(100),
    applicantName: z.string().trim().min(1).max(120),
    applicantEmail: z.string().trim().email().max(254),
    phone: optionalShortText(40),
    portfolioUrl: optionalSafeUrl,
    linkedinUrl: optionalSafeUrl,
    resumeUrl: optionalSafeUrl,
    coverLetter: optionalShortText(5000),
  })
  .strict();

export const applicationUpdateSchema = z
  .object({
    status: z.enum(["PENDING", "REVIEWING", "SHORTLISTED", "REJECTED", "HIRED"]).optional(),
    notes: optionalShortText(4000),
  })
  .strict();

export const jobCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    slug: z.string().trim().min(1).max(160),
    category: z.string().trim().max(80).optional(),
    type: z.string().trim().max(80).optional(),
    rate: z.string().trim().max(80).optional(),
    location: z.string().trim().max(120).optional(),
    skills: z.array(z.string().trim().max(60)).max(30).optional(),
    description: z.string().trim().max(10000).optional(),
    responsibilities: z.array(z.string().trim().max(400)).max(30).optional(),
    requirements: z.array(z.string().trim().max(400)).max(30).optional(),
    featured: z.boolean().optional(),
    isActive: z.boolean().optional(),
    order: z.coerce.number().int().min(0).max(10000).optional(),
  })
  .strict();

export const jobUpdateSchema = jobCreateSchema.partial().strict();

export const serviceCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    slug: z.string().trim().min(1).max(160),
    num: z.string().trim().max(10).optional(),
    summary: optionalShortText(500),
    description: z.string().trim().max(10000).optional(),
    capabilities: z.array(z.string().trim().max(80)).max(30).optional(),
    category: z.string().trim().max(80).optional(),
    iconName: optionalShortText(60),
    featured: z.boolean().optional(),
    isActive: z.boolean().optional(),
    order: z.coerce.number().int().min(0).max(10000).optional(),
  })
  .strict();

export const serviceUpdateSchema = serviceCreateSchema.partial().strict();

export const ecosystemCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    category: z.string().trim().max(80).optional(),
    tagline: optionalShortText(200),
    description: z.string().trim().min(1).max(5000),
    logoUrl: optionalSafeUrl,
    websiteUrl: optionalSafeUrl,
    metrics: optionalShortText(200),
    featured: z.boolean().optional(),
    isActive: z.boolean().optional(),
    order: z.coerce.number().int().min(0).max(10000).optional(),
  })
  .strict();

export const ecosystemUpdateSchema = ecosystemCreateSchema.partial().strict();

export const techStackCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    category: z.string().trim().max(80).optional(),
    description: z.string().trim().max(500).optional(),
    order: z.coerce.number().int().min(0).max(10000).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const techStackUpdateSchema = techStackCreateSchema.partial().strict();

export const settingsUpdateSchema = z
  .object({
    companyName: z.string().trim().min(1).max(160).optional(),
    tagline: z.string().trim().max(240).optional(),
    primaryEmail: z.string().trim().email().max(254).optional(),
    supportEmail: z.union([z.string().trim().email().max(254), z.literal(""), z.null()]).optional(),
    phone: optionalShortText(40),
    address: optionalShortText(250),
    instagramUrl: optionalSafeUrl,
    youtubeUrl: optionalSafeUrl,
    linkedinUrl: optionalSafeUrl,
    twitterUrl: optionalSafeUrl,
    githubUrl: optionalSafeUrl,
    announcementText: optionalShortText(300),
    announcementActive: z.boolean().optional(),
    heroHeadline: optionalShortText(200),
    heroSubheadline: optionalShortText(500),
  })
  .strict();

export async function parseJsonBody<T>(
  req: Request,
  schema: z.ZodType<T>,
  maxBytes = MAX_DEFAULT_BODY_BYTES
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Content-Type must be application/json" },
        { status: 415 }
      ),
    };
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Payload too large" }, { status: 413 }),
    };
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invalid request body" }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Payload too large" }, { status: 413 }),
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Malformed JSON payload" }, { status: 400 }),
    };
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Validation failed",
          details: result.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: result.data };
}
