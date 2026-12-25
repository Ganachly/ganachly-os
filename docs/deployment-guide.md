# Ganachly OS — Production Deployment Guide

Last updated: **2026-12-25 (Phase 9)**

This runbook documents the verified infrastructure state of **Ganachly OS** and the exact final cutover steps to take `https://os.ganachly.in` live on Vercel + Supabase.

---

## 1. Verified Infrastructure Status

| Resource | Status | Verified Details |
|---|---|---|
| **Supabase Project** | **Provisioned & Healthy** | Name: `ganachly-os` · Ref: `ieickdjwiwberphrhvjr` · Region: `ap-south-1` (Mumbai) · Engine: PostgreSQL `17.12` · Status: `ACTIVE_HEALTHY` |
| **Database Migrations** | **17/17 Applied** | `supabase/migrations/202612240001` through `202612240017` · 95/95 public tables RLS enabled · 0 anon grants · 0 public `SECURITY DEFINER` functions |
| **Owner Account** | **Active** | `hardikkush987@gmail.com` provisioned (`profiles_count = 1`, `pending_invites = 0`) |
| **Private Storage** | **Provisioned** | Bucket `ganachly-private-docs` (`public = false`, 15 MB bucket cap, deny-all-direct, 120s signed URLs via server handlers) |
| **Vercel Project** | **Created** | Name: `ganachly-os` · Project ID: `prj_epq0nTTxDKJbiNFGR5HjiQ0JQCVk` · Team: `team_nITCmSakDT1e2zDwyHeMtYJc` (Hobby) · Framework: `nextjs` · Node: `26.x` · Fluid Compute: `true` · Default Region: `bom1` (Mumbai) |
| **CI Workflow & Vercel Config** | **Committed** | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) (Node 22 quality gate) & [`vercel.json`](../vercel.json) (`bom1` + Fluid Compute) |
| **GitHub Private Repo** | **Pending Owner Action** | Local `main` branch ready & clean; no remote configured yet (`git remote -v` empty) |
| **Vercel Env Vars & Domain** | **Pending Owner Action** | Add all 10 env vars (8 Plain/Config + 2 Secrets) and attach `os.ganachly.in` in Vercel Dashboard (Steps 2–3 below) |
| **Live Hosted Cutover & Smoke Test** | **Pending Owner Action** | GoDaddy DNS CNAME + Supabase Auth Redirect URLs + first Vercel production deployment + live `https://os.ganachly.in` smoke test |

> [!NOTE]
> **Existing site protection**: Creating `ganachly-os` (`prj_epq0nTTxDKJbiNFGR5HjiQ0JQCVk`) and using the subdomain `os.ganachly.in` does **not** touch your existing Vercel projects (`ganachly`, `ganachlyy`) or your root domain `ganachly.in`.

---

## 2. Step-by-Step Live Cutover Checklist (Owner Actions)

### Step 1 — Create Private GitHub Repository & Push `main`
1. Create a **Private** repository on GitHub under your organization or account:
   - Recommended: `https://github.com/Ganachly/ganachly-os` (Visibility: **Private**, do **not** initialize with README/license/.gitignore).
2. Confirm `.env.local` is ignored locally and push `main`:
   ```powershell
   git check-ignore -v .env.local
   # Expected: .gitignore:... .env.local

   git remote add origin https://github.com/Ganachly/ganachly-os.git
   git push -u origin main
   ```
3. Verify GitHub Actions **CI Quality Gate** (`.github/workflows/ci.yml`) runs and passes (`typecheck`, `lint`, `test`, `build`).
4. In **Vercel Dashboard → `ganachly-os` (`prj_epq0nTTxDKJbiNFGR5HjiQ0JQCVk`) → Settings → Git**, click **Connect Git Repository** and select `Ganachly/ganachly-os` (Production Branch: `main`).

---

### Step 2 — Configure All 10 Environment Variables in Vercel
Open **Vercel Dashboard → `ganachly-os` → Settings → Environment Variables** and add all 10 variables below.

> [!CAUTION]
> Never prefix `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` with `NEXT_PUBLIC_`, and always set their Vercel variable type to **Secret** (not Plain/Config).

| Variable | Type | Target Environments | Value |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Plain / Config | Production, Preview | `https://os.ganachly.in` |
| `NEXT_PUBLIC_APP_URL` | Plain / Config | Development | `http://localhost:3000` |
| `NEXT_PUBLIC_APP_NAME` | Plain / Config | Production, Preview, Development | `Ganachly OS` |
| `NEXT_PUBLIC_DEFAULT_TIMEZONE` | Plain / Config | Production, Preview, Development | `Asia/Kolkata` |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | Plain / Config | Production, Preview, Development | `INR` |
| `NEXT_PUBLIC_SUPABASE_URL` | Plain / Config | Production, Preview, Development | `https://ieickdjwiwberphrhvjr.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Plain / Config | Production, Preview, Development | `sb_publishable_IDk7_J4UOlRd_LZWn06W9g_G0ah89Z9` |
| `GEMINI_MODEL` | Plain / Config | Production, Preview, Development | `gemini-2.5-flash` |
| `LOG_LEVEL` | Plain / Config | Production, Preview, Development | `info` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | Production, Preview | Paste from Supabase Dashboard → Project Settings → API Keys → **Secret key** (never the publishable key) |
| `GEMINI_API_KEY` | **Secret** | Production, Preview | Paste from Google AI Studio (your local `.env.local` value) |

---

### Step 3 — Attach Custom Domain `os.ganachly.in` & Update GoDaddy DNS + Supabase Auth

#### 3.1 Attach Domain in Vercel
1. Open **Vercel Dashboard → `ganachly-os` → Settings → Domains**.
2. Click **Add Domain**, enter `os.ganachly.in`, and assign it to Production (`main`).
3. Note any exact DNS CNAME or TXT verification value Vercel displays for this project.

#### 3.2 Add DNS Record at GoDaddy (`domaincontrol.com`)
Your domain `ganachly.in` uses GoDaddy nameservers (`ns43.domaincontrol.com`, `ns44.domaincontrol.com`) and is already verified on Vercel (`verified: true`). Based on Vercel's `get_domain_config` output for `os.ganachly.in` (recommended CNAME `cname.vercel-dns.com.`, fallback A `76.76.21.21`), add this single record in **GoDaddy DNS Management for `ganachly.in`**:

| Type | Name / Host | Value / Points To | TTL |
|---|---|---|---|
| `CNAME` | `os` | `cname.vercel-dns.com` *(or the exact project-specific CNAME shown in Vercel Domains if different)* | Default (600s / 1 Hour) |

> [!WARNING]
> **Preserve existing DNS records**: Do **not** modify or delete existing `@`, `www`, `MX`, SPF/DKIM, or domain verification `TXT` records on `ganachly.in`.

4. Return to **Vercel → `ganachly-os` → Settings → Domains** and confirm `os.ganachly.in` shows **Valid Configuration** and an active SSL/TLS certificate.

#### 3.3 Update Supabase Auth URL Configuration
Open **Supabase Dashboard → `ganachly-os` → Authentication → URL Configuration**:
- **Site URL**: `https://os.ganachly.in`
- **Additional Redirect URLs** (add all four):
  - `https://os.ganachly.in/auth/callback`
  - `https://os.ganachly.in/reset-password`
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/reset-password`
- Confirm **Allow new users to sign up** remains **OFF** (admin-only account creation).

---

### Step 4 — Deploy & Run Live Production Smoke Tests
Trigger the first production deployment (automatically after connecting `main` in Step 1, or click **Redeploy** after adding env vars in Step 2), then verify all checks below against `https://os.ganachly.in`:

1. **Health endpoint & DB reachability**:
   ```bash
   curl -i https://os.ganachly.in/api/health
   ```
   Confirm:
   - HTTP `200 OK`
   - JSON contains `"status": "ok"`, `"supabaseConfigured": true`, `"adminKeyConfigured": true`, `"geminiConfigured": true`, and `"database": { "status": "reachable" }`.
   - Security headers present: `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy` (without `unsafe-eval`), and **no** `X-Powered-By`.

2. **Authentication & route protection**:
   ```bash
   curl -I https://os.ganachly.in/dashboard
   # Expected: HTTP 307 Location: /login?next=%2Fdashboard

   curl -i https://os.ganachly.in/api/v1/search?q=test
   # Expected: HTTP 401 Unauthorized
   ```

3. **Live browser verification as Owner (`hardikkush987@gmail.com`)**:
   - Sign in at `https://os.ganachly.in/login`.
   - Enroll TOTP MFA in `/settings/security`.
   - Verify `/dashboard`, `/orders`, `/pos`, `/inventory`, `/recipes`, `/finance/journals`, `/gst`, `/reports/sales`, and `/audit-logs` load cleanly.
   - Upload a test invoice/PDF (**under 4 MB**) on `/documents`, verify the **120-second** signed URL opens the file, and delete/archive the test document afterward.
   - Run one read-only question on `/ai-assistant` (e.g., *"What were my sales this month?"*) and confirm Gemini responds cleanly without fabricating data.

4. **Check Vercel Runtime Logs**:
   - Open **Vercel Dashboard → `ganachly-os` → Logs** and confirm zero unhandled `5xx` errors during the smoke test.

---

## 3. Platform Limits & Operational Notes

- **Document Upload Payload Limit on Vercel Functions**: Vercel Functions cap direct HTTP request bodies at **4.5 MB** (`413 FUNCTION_PAYLOAD_TOO_LARGE`), whereas the Supabase `ganachly-private-docs` bucket allows up to **15 MB**. Files under 4 MB upload directly through `POST /api/v1/documents/upload`; if larger PDFs/scans (4–15 MB) are needed later, upgrade the upload endpoint to issue a direct Supabase Storage signed upload URL (`createSignedUploadUrl`).
- **Rate Limiting Scale Note**: `src/lib/rate-limit.ts` enforces in-memory rate limits per serverless instance (`429` + `Retry-After`). For multi-instance or high-concurrency protection, add Upstash Redis or Vercel WAF rate-limiting rules.
- **Function Region**: `vercel.json` pins Vercel Functions to Mumbai (`bom1`) with Fluid Compute enabled, colocating compute directly next to Supabase `ap-south-1` (Mumbai) for minimal database latency.
- **Feature Flags**: Risky or optional modules can be toggled from `/settings/integrations` without redeploying.

---

## 4. Rollback & Incident Response

1. **Instant Rollback (Application)**:
   - In **Vercel Dashboard → `ganachly-os` → Deployments**, select the last known good production deployment → **⋯ → Instant Rollback**.
   - Note: Rolling back pauses automatic domain assignment for new pushes until you promote a new deployment (`vercel promote`).
2. **Database Rollback**:
   - Follow [`docs/backup-and-recovery.md`](./backup-and-recovery.md). Never run ad-hoc `DROP` statements against production.
3. **Secret Rotation**:
   - If `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` is ever suspected leaked, rotate it immediately in the provider dashboard, update the **Secret** env var in Vercel Dashboard, and trigger a Production redeploy.
