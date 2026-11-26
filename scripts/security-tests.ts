/**
 * Automated Security Regression Test Suite
 * Run with: npx tsx scripts/security-tests.ts
 */
import assert from "node:assert/strict";
import { SignJWT } from "jose/jwt/sign";
import { createSessionToken, verifySessionToken } from "../src/lib/auth";
import { checkRateLimit } from "../src/lib/rate-limit";
import { getCorsHeaders, verifyCsrfOrigin } from "../src/lib/security";
import {
  applicationCreateSchema,
  ecosystemCreateSchema,
  inquiryCreateSchema,
  parseJsonBody,
  settingsUpdateSchema,
} from "../src/lib/validation";

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL: ${name}`, err);
  }
}

async function main() {
  // Ensure test JWT_SECRET is set if running standalone without .env loaded
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    process.env.JWT_SECRET = "test_only_32_plus_char_secret_key_for_unit_suite_12345";
  }

  await test("JWT: valid session token verifies cleanly", async () => {
    const token = await createSessionToken({
      id: "user_1",
      email: "admin@clownbros.com",
      name: "Admin",
      role: "ADMIN",
    });
    const decoded = await verifySessionToken(token);
    assert.ok(decoded);
    assert.equal(decoded.id, "user_1");
    assert.equal(decoded.role, "ADMIN");
  });

  await test("JWT: rejects token signed with hardcoded old fallback secret", async () => {
    const oldSecret = new TextEncoder().encode(
      "clownbros_luxury_matrix_secret_key_2026_supreme_jwt_token"
    );
    const forged = await new SignJWT({
      id: "attacker",
      email: "attacker@evil.example",
      name: "Attacker",
      role: "SUPERADMIN",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(oldSecret);

    const decoded = await verifySessionToken(forged);
    assert.equal(decoded, null);
  });

  await test("JWT: rejects token with invalid role claim", async () => {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const badRoleToken = await new SignJWT({
      id: "u1",
      email: "a@b.com",
      name: "X",
      role: "ROOT_GOD",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer("clownbros-hq")
      .setAudience("clownbros-hq-admin")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secret);

    const decoded = await verifySessionToken(badRoleToken);
    assert.equal(decoded, null);
  });

  await test("Validation: rejects javascript: and data: URLs (XSS prevention)", () => {
    const appRes = applicationCreateSchema.safeParse({
      jobId: "job_1",
      applicantName: "Alice",
      applicantEmail: "alice@example.com",
      portfolioUrl: "javascript:alert(1)",
    });
    assert.equal(appRes.success, false);

    const ecoRes = ecosystemCreateSchema.safeParse({
      title: "Node",
      description: "Desc",
      websiteUrl: "data:text/html,<script>alert(1)</script>",
    });
    assert.equal(ecoRes.success, false);

    const settingsRes = settingsUpdateSchema.safeParse({
      githubUrl: "vbscript:msgbox(1)",
    });
    assert.equal(settingsRes.success, false);
  });

  await test("Validation: rejects mass-assignment extra fields (.strict())", () => {
    const res = inquiryCreateSchema.safeParse({
      name: "Bob",
      email: "bob@example.com",
      message: "Hello",
      status: "CONTACTED",
      id: "forged_id",
    });
    assert.equal(res.success, false);
  });

  await test("Validation: rejects non-JSON Content-Type (415) and oversized body (413)", async () => {
    const req415 = new Request("http://localhost:3001/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ name: "A", email: "a@b.com", message: "hi" }),
    });
    const r1 = await parseJsonBody(req415, inquiryCreateSchema);
    assert.equal(r1.ok, false);
    if (!r1.ok) assert.equal(r1.response.status, 415);

    const req413 = new Request("http://localhost:3001/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "A",
        email: "a@b.com",
        message: "x".repeat(70_000),
      }),
    });
    const r2 = await parseJsonBody(req413, inquiryCreateSchema);
    assert.equal(r2.ok, false);
    if (!r2.ok) assert.equal(r2.response.status, 413);
  });

  await test("RateLimit: blocks after exceeding threshold", () => {
    const key = `test-rl-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      assert.equal(checkRateLimit(key, 3, 60_000).allowed, true);
    }
    const blocked = checkRateLimit(key, 3, 60_000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds > 0);
  });

  await test("CSRF & CORS: blocks untrusted origins and avoids wildcard *", () => {
    const evilPost = new Request("http://localhost:3001/api/settings", {
      method: "PUT",
      headers: {
        Host: "localhost:3001",
        Origin: "https://evil-attacker.example",
      },
    });
    assert.equal(verifyCsrfOrigin(evilPost), false);

    const corsEvil = getCorsHeaders(evilPost);
    assert.equal(corsEvil["Access-Control-Allow-Origin"], undefined);

    const trustedReq = new Request("http://localhost:3001/api/jobs", {
      method: "GET",
      headers: { Origin: "https://clownbros.vercel.app" },
    });
    const corsTrusted = getCorsHeaders(trustedReq);
    assert.equal(corsTrusted["Access-Control-Allow-Origin"], "https://clownbros.vercel.app");
  });

  // Live HTTP security checks against local dev server if running
  const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3001";
  let serverUp = false;
  try {
    const ping = await fetch(`${baseUrl}/api/health`);
    serverUp = ping.status > 0;
  } catch {
    serverUp = false;
  }

  if (serverUp) {
    await test("HTTP: unauthenticated admin endpoints return 401", async () => {
      for (const [method, path] of [
        ["GET", "/api/inquiries"],
        ["GET", "/api/applications"],
        ["PUT", "/api/settings"],
        ["POST", "/api/jobs"],
        ["DELETE", "/api/services/nonexistent"],
      ] as const) {
        const res = await fetch(`${baseUrl}${path}`, { method });
        assert.equal(res.status, 401, `${method} ${path} should return 401`);
      }
    });

    await test("HTTP: security headers are present on responses", async () => {
      const res = await fetch(`${baseUrl}/login`);
      assert.equal(res.headers.get("x-content-type-options"), "nosniff");
      assert.equal(res.headers.get("x-frame-options"), "DENY");
      assert.ok(res.headers.get("content-security-policy"));
      assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    });

    await test("HTTP: public GET /api/jobs does not leak applicant PII", async () => {
      const jobsRes = await fetch(`${baseUrl}/api/jobs`);
      assert.equal(jobsRes.status, 200);
      const jobs = (await jobsRes.json()) as Array<{ id: string }>;
      if (jobs.length > 0) {
        const detailRes = await fetch(`${baseUrl}/api/jobs/${jobs[0].id}`);
        assert.equal(detailRes.status, 200);
        const detail = (await detailRes.json()) as Record<string, unknown>;
        assert.equal(detail.JobApplication, undefined);
      }
    });
  } else {
    console.log("INFO: Live server not reachable at", baseUrl, "- skipped HTTP smoke tests.");
  }

  console.log(`\nSecurity test results: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main();
