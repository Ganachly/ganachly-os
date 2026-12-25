# Ganachly OS — Security Plan

Last updated: **2026-12-25 (Phase 9)**

## Defense-in-Depth Layers

1. **Authentication (Phase 2 — Verified)**
   - Supabase Auth with **public signup disabled**.
   - Only Owner / Super Admin can create accounts via server-only Route Handler (`/api/v1/admin/users`) using `SUPABASE_SERVICE_ROLE_KEY`.
   - Never trust `user_metadata` in authorization checks (user-editable); store authorization facts in RBAC database tables / `app_metadata`.
   - Active-user check + optional TOTP MFA support (`/settings/security`).
   - *Accepted Free-plan advisory*: `auth_leaked_password_protection` (HaveIBeenPwned) requires a Supabase Pro plan and is tracked as an accepted risk until upgrade; admin-only account creation and MFA remain active.

2. **Server & Route Authorization (Phases 2–8 — Verified)**
   - Next.js middleware refreshes session cookies and enforces auth redirects across all protected routes (`103/103` smoke-tested HTTP `307` → `/login?next=...`).
   - Every Server Action and API route verifies `supabase.auth.getUser()` and checks explicit module permissions (never trusting client-supplied `userId`, `role`, or `businessId`).
   - Protected API endpoints return HTTP `401` unauthenticated (`9/9` smoke-tested).

3. **PostgreSQL Row Level Security (Phases 2–8 — Verified)**
   - RLS enabled on **95/95** tables in `public` (`tables_without_rls = 0`).
   - Zero anonymous grants (`anon_table_grants = 0`, `anon_rpc_grants = 0`).
   - Zero `SECURITY DEFINER` functions in `public`; all 21 `public.rpc_*` functions are `SECURITY INVOKER` with `SET search_path = ''`. Internal helpers live exclusively in a non-exposed `private` schema.
   - Use `TO authenticated` (never deprecated `auth.role()`).
   - Provide both `USING` and `WITH CHECK` on `UPDATE` policies.
   - Immutable `audit_logs` and posted accounting entries enforced via database triggers.
   - Verified with Supabase Security Advisor (`0` DB/RLS lints) and Performance Advisor (`0` FK/RLS warnings).

4. **Secret Handling (Verified)**
   - `src/lib/supabase/admin.ts` imports `server-only`.
   - `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` are never prefixed with `NEXT_PUBLIC_`, never exposed in browser bundles, and stored only in `.env.local` (git-ignored) and Vercel Secret environment variables.
   - `.env.example` contains safe placeholders only.
   - `src/lib/logger.ts` recursively redacts sensitive keys (`password`, `token`, `secret`, `authorization`, `cookie`, `apikey`, `key`, `cvv`, `card`).

5. **HTTP, CSP & Rate-Limit Hardening (Phase 8 — Verified)**
   - `poweredByHeader: false`
   - `X-Frame-Options: DENY`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `Content-Security-Policy`: strict production policy without `'unsafe-eval'` (`script-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`, `object-src 'none'`, `connect-src 'self' https://*.supabase.co wss://*.supabase.co`).
   - API rate limiting (`src/lib/rate-limit.ts`) returning HTTP `429` + `Retry-After` on sensitive routes:
     - `/api/v1/ai-assistant/query` (20 / 5 min)
     - `/api/v1/documents/upload` (30 / 5 min)
     - `/api/v1/admin/users` (15 / 5 min)
     - `/api/v1/pos/sync` (60 / 1 min)
     - *Scale note*: Current limiter is single-instance in-memory; back with Upstash Redis or Vercel WAF rules if horizontally scaled.
   - Safe client error shaping (`toSafeClientError`) prevents leaking SQL errors, stack traces, or internal paths.

6. **Private Storage & Uploads (Phase 7 — Verified)**
   - Private Supabase Storage bucket `ganachly-private-docs` (`public = false`, zero direct `storage.objects` policies — deny-all-direct access).
   - 15 MB Supabase bucket cap (note: Vercel serverless Function request bodies cap at **4.5 MB** when uploading through `/api/v1/documents/upload`), strict MIME/extension allowlist.
   - Uploads and short-lived **120-second** signed URLs are mediated exclusively by authenticated server Route Handlers after RBAC + `public.documents` RLS verification.

7. **Dependency Security Audit (`npm audit --omit=dev`)**
   - Two semver-major advisories documented transparently in [`docs/qa-report.md`](./qa-report.md) (intentionally not auto-upgraded to preserve Next.js 15 + Zod 3 stability):
     1. `postcss <=8.5.22` via `next@15.5.31` (fix requires `next@16.5.3`; build-time only against trusted stylesheets).
     2. `zod@3.24.2` (fix requires `zod@4.x`; mitigated via explicit `.max()` bounds + API rate limiting).
   - Schedule controlled major-version upgrades post-launch once all peer plugins align.
