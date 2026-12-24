# Ganachly OS — Security Plan

## Defense-in-Depth Layers

1. **Authentication (Phase 2)**
   - Supabase Auth with **public signup disabled**.
   - Only Owner / Super Admin can create accounts via server-only Route Handler using `SUPABASE_SERVICE_ROLE_KEY`.
   - Never trust `user_metadata` in authorization checks (user-editable); store authorization facts in RBAC database tables / `app_metadata`.
   - Active-user check + optional TOTP MFA support.

2. **Server & Route Authorization (Phase 2+)**
   - Next.js middleware refreshes session cookies and enforces auth redirects once Phase 2 owner bootstrap completes.
   - Every Server Action and API route verifies `supabase.auth.getUser()` and checks explicit module permissions (never trusting client-supplied `userId`, `role`, or `businessId`).

3. **PostgreSQL Row Level Security (Phase 2+)**
   - RLS enabled on **every** table in `public`.
   - Use `TO authenticated` (never deprecated `auth.role()`).
   - Provide both `USING` and `WITH CHECK` on `UPDATE` policies.
   - Use `CREATE VIEW ... WITH (security_invoker = true)` for reporting views.
   - Place `SECURITY DEFINER` helpers only in a non-exposed private schema with strict `auth.uid()` checks.
   - Verify every migration with Supabase `get_advisors`.

4. **Secret Handling**
   - `src/lib/supabase/admin.ts` imports `server-only`.
   - `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` are never prefixed with `NEXT_PUBLIC_`.
   - `.env.local` is git-ignored; `.env.example` holds placeholders only.
   - `src/lib/logger.ts` recursively redacts sensitive keys (`password`, `token`, `secret`, `authorization`, `cookie`, `apikey`, `key`, `cvv`, `card`).

5. **HTTP & Client Hardening (Phase 1 Active)**
   - `poweredByHeader: false`
   - `X-Frame-Options: DENY`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - Safe client error shaping (`toSafeClientError`) prevents leaking SQL errors, stack traces, or internal paths.

6. **Private Storage & Uploads (Phase 7)**
   - Private Supabase Storage buckets scoped by `business_id/<entity>/...`.
   - MIME/extension allowlist + max 10 MB size limit.
   - Access strictly via short-lived (5-minute) signed URLs after permission verification.
