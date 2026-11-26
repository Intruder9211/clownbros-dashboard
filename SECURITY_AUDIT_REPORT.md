# Security Audit Report — ClownBros HQ (`clownbros-dashboard`)

**Audit Date:** 2026-11-26  
**Target:** `clownbros-dashboard` (ClownBros HQ Admin Console & Public Content API)  
**Standards Referenced:** OWASP Top 10:2025, OWASP ASVS 5.0.0, OWASP Authentication / Session Management / API Security Cheat Sheets

---

## 1. Project Architecture & Technologies Inspected

- **Frontend / Full-Stack Framework:** Next.js `15.1.7` (App Router, React `19.0.0`, TypeScript `5.7.3`, Tailwind CSS `3.4.17`)
- **Database & ORM:** PostgreSQL (Neon Serverless) via Prisma ORM (`@prisma/client` `6.4.1` / `6.19.3`)
- **Authentication & Sessions:** Custom `jose` (`6.0.8`) HS256 JWT stored in `cb_matrix_session` `HttpOnly` cookie + `bcryptjs` (`3.0.2`) password hashing
- **Validation:** `zod` (added during remediation)
- **Entry Points:**
  - Public UI: `/login`
  - Authenticated Admin UI: `/`, `/inquiries`, `/services`, `/jobs`, `/ecosystem`, `/settings`
  - Public Read/Submit APIs: `GET /api/jobs`, `GET /api/jobs/[id]`, `GET /api/services`, `GET /api/ecosystem`, `GET /api/settings`, `GET /api/tech-stack`, `GET /api/health`, `POST /api/inquiries`, `POST /api/applications`, `POST /api/auth/login`, `POST /api/auth/logout`
  - Admin APIs: `GET/PUT/DELETE` on `/api/inquiries/**`, `/api/applications/**`, `/api/jobs/**`, `/api/services/**`, `/api/ecosystem/**`, `/api/tech-stack/**`, `PUT /api/settings`, `GET /api/auth/me`
- **File Uploads:** None implemented (resume/portfolio are external URL references).

---

## 2. Threat Model Summary

- **Assets:** `AdminUser` credentials & sessions, `Inquiry` client PII, `JobApplication` candidate PII (emails, phone numbers, resumes, cover letters, internal notes), `CompanyProfile` settings, public website content (`Service`, `Job`, `EcosystemItem`, `TechStackItem`).
- **Trust Boundaries:**
  1. Unauthenticated internet clients & `clownbros.vercel.app` frontend ↔ Public API endpoints.
  2. Authenticated admin browser ↔ Next.js Middleware & Admin API route handlers.
  3. Next.js Server ↔ Neon PostgreSQL database.
- **Primary Threat Actors:** Unauthenticated external attackers (PII scraping, brute-force login, XSS/CSRF, mass assignment), malicious job/inquiry submitters, compromised `EDITOR` accounts attempting privilege escalation.

---

## 3. Security Vulnerabilities Discovered & Remediated

| ID | Severity | Vulnerability | Location | Status |
|---|---|---|---|---|
| **V-01** | **Critical** | Hardcoded fallback `JWT_SECRET` allowing JWT forgery if env var missing (`CWE-798`) | `src/lib/auth.ts`, `src/middleware.ts` | **Fixed** (fail-closed if `< 32` chars) |
| **V-02** | **Critical** | Hardcoded Superadmin password & `"Quick Fill Superadmin"` button shipped in client JS bundle (`CWE-798`) | `src/app/(auth)/login/page.tsx`, `prisma/seed.ts` | **Fixed** (removed from UI; `SEED_ADMIN_PASSWORD` env required in seed) |
| **V-03** | **High** | Public `GET /api/jobs/[id]` leaked all `JobApplication` candidate PII (names, emails, phones, resumes, notes) without auth (`CWE-200` / `CWE-862`) | `src/app/api/jobs/[id]/route.ts` | **Fixed** (applicant records included only for DB-verified admins) |
| **V-04** | **High** | Missing server-side authentication & RBAC inside API route handlers; relied solely on middleware (`CWE-862`) | `src/app/api/**` | **Fixed** (`requireAdmin()` enforces JWT + DB user lookup + RBAC on every admin route) |
| **V-05** | **High** | Missing input validation, mass assignment risk, and unvalidated `javascript:`/`data:` URLs (`CWE-20`, `CWE-915`) | `src/app/api/**` | **Fixed** (`zod` `.strict()` schemas, `http/https`-only URL validation, `64KB` body limit, `415`/`413` checks) |
| **V-06** | **High** | Wildcard CORS (`Access-Control-Allow-Origin: *`) & missing CSRF `Origin` validation on state-changing requests (`CWE-942`, `CWE-352`) | `src/middleware.ts`, `src/app/api/**` | **Fixed** (explicit `ALLOWED_ORIGINS` allowlist + `verifyCsrfOrigin()`) |
| **V-07** | **High** | No rate limiting / brute-force protection on `/api/auth/login`, `/api/inquiries`, `/api/applications` (`CWE-307`, `CWE-770`) | `src/app/api/auth/login`, `inquiries`, `applications` | **Fixed** (sliding-window rate limiting + constant-time dummy hash check on login) |
| **V-08** | **High/Critical** | Vulnerable npm dependencies (`next` 15.1.7 Critical, `prisma`/`sharp`/`postcss` High in `npm audit`) | `package.json`, `package-lock.json` | **Open — Manual Action** (requires coordinated major/minor upgrade & regression testing) |
| **V-09** | **Medium** | Missing HTTP security headers (CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) & `X-Powered-By` disclosure | `src/middleware.ts`, `next.config.ts` | **Fixed** |
| **V-10** | **Medium** | Permissive `images.remotePatterns: hostname: "**"` in `next.config.ts` (`CWE-918`) | `next.config.ts` | **Fixed** (restricted to `clownbros.vercel.app`, `clownbros.com`, `*.clownbros.com`) |
| **V-11** | **Medium** | `/api/health` leaked raw database error messages (`CWE-209`) | `src/app/api/health/route.ts` | **Fixed** (generic `503` message) |
| **V-12** | **Medium** | Potential Open Redirect via `from` query parameter on `/login` (`CWE-601`) | `src/app/(auth)/login/page.tsx` | **Fixed** (restricted to relative `/` paths) |
| **V-13** | **Low** | Missing `.env.example`, `lastLoginAt` tracking, and structured security event logging | `.env.example`, `src/lib/security.ts`, `login/route.ts` | **Fixed** |

---

## 4. Files & Components Modified / Created

- **Created:** `src/lib/security.ts`, `src/lib/rate-limit.ts`, `src/lib/validation.ts`, `.env.example`, `scripts/security-tests.ts`, `SECURITY_AUDIT_REPORT.md`, `SECURITY_CHECKLIST.md`
- **Modified:** `src/lib/auth.ts`, `src/middleware.ts`, `next.config.ts`, `prisma/seed.ts`, `src/app/(auth)/login/page.tsx`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/health/route.ts`, `src/app/api/settings/route.ts`, `src/app/api/inquiries/route.ts`, `src/app/api/inquiries/[id]/route.ts`, `src/app/api/applications/route.ts`, `src/app/api/applications/[id]/route.ts`, `src/app/api/jobs/route.ts`, `src/app/api/jobs/[id]/route.ts`, `src/app/api/services/route.ts`, `src/app/api/services/[id]/route.ts`, `src/app/api/ecosystem/route.ts`, `src/app/api/ecosystem/[id]/route.ts`, `src/app/api/tech-stack/route.ts`, `src/app/api/tech-stack/[id]/route.ts`, `package.json`, `package-lock.json`

---

## 5. Tests Executed & Results

1. **TypeScript Static Check (`npx tsc --noEmit`):** **PASS** (0 errors).
2. **Automated Security Regression Suite (`npx tsx scripts/security-tests.ts`):** **11 passed, 0 failed**:
   - JWT verification & rejection of forged tokens signed with the old fallback secret
   - Rejection of invalid JWT role claims
   - Rejection of `javascript:`, `data:`, `vbscript:` URLs in application/ecosystem/settings schemas
   - Rejection of mass-assignment extra fields via `.strict()` schemas
   - Rejection of non-JSON `Content-Type` (`415`) and oversized payloads > 64KB (`413`)
   - Rate limiter enforcement & `Retry-After` calculation
   - CSRF origin blocking & non-wildcard CORS enforcement
   - Live HTTP tests against `http://localhost:3001`: unauthenticated admin endpoints return `401`, security headers present on responses, public `GET /api/jobs/[id]` does not expose `JobApplication` PII.
3. **Dependency Audit (`npm audit --json`):** Completed — identified 1 Critical (`next`), 7 High, 1 Moderate.

---

## 6. Tests Not Executed / Remaining Risks

- **Authenticated RBAC CRUD Matrix (`EDITOR` vs `ADMIN` vs `SUPERADMIN`):** Not executed end-to-end against live DB with seeded `EDITOR` user (verified via code inspection of `requireAdmin()`).
- **Production `next build` after final security edits:** `npx tsc --noEmit` and live `next dev` HTTP checks passed; `next build` was run prior to security edits and should be re-run before deployment after stopping the dev server if `query_engine-windows.dll.node` is locked.
- **In-Memory Rate Limiter:** `src/lib/rate-limit.ts` is per-instance in-memory; on multi-instance serverless hosting (e.g., Vercel), distributed brute-force requests across edge/lambda instances are not globally coordinated without Redis/Upstash.
- **No MFA / Email-based Password Reset:** Admin accounts currently rely on email + password without TOTP/WebAuthn MFA.

---

## 7. Manual Actions Required Before Production Deployment

1. **Rotate Admin Password Immediately:** The previously seeded password (`clownbros2026!`) was exposed in source code and git history. Rotate the `admin@clownbros.com` password in Neon DB immediately.
2. **Verify `JWT_SECRET` in Production:** Ensure `JWT_SECRET` in Vercel/production environment is a freshly generated 32+ byte cryptographically random value (`openssl rand -base64 32`).
3. **Upgrade Vulnerable Dependencies:** Schedule an upgrade of `next` (to patched `15.x` / `16.x` release), `prisma`, `sharp`, and `postcss` and re-run `npm audit` + regression tests.
4. **Configure Distributed Rate Limiting:** Back `checkRateLimit` with Upstash Redis or Vercel WAF rate-limiting rules for production.
5. **Verify Neon Database Backups & Least-Privilege:** Confirm Neon automated snapshots/PITR retention and ensure the runtime `DATABASE_URL` uses a least-privilege role rather than the database owner if possible.
6. **Set `ALLOWED_ORIGINS`:** Explicitly configure `ALLOWED_ORIGINS` in production environment variables.
