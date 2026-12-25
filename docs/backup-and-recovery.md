# Ganachly OS — Backup & Recovery Runbook

Last updated: **2026-12-25 (Phase 9)**

---

## 1. Production Data Stores & Inventory

| Component | Identifier / Location | Engine / Config | Critical Data |
|---|---|---|---|
| **Primary Database** | Supabase project `ganachly-os` (`ieickdjwiwberphrhvjr`) · Region `ap-south-1` (Mumbai) | PostgreSQL `17.12` · 95 public tables (all RLS enabled) · 17 tracked SQL migrations (`supabase/migrations/202612240001`–`0017`) | Orders, POS sales, immutable stock ledger, double-entry accounting journals, GST registers, recipes, payroll, audit logs |
| **Authentication** | Supabase Auth (`auth` schema on `ieickdjwiwberphrhvjr`) | Email/password + TOTP MFA · Public signup disabled | User accounts, password hashes, MFA factors, sessions |
| **Private File Storage** | Supabase Storage bucket `ganachly-private-docs` | `public = false` · 15 MB max · deny-all-direct · 120s signed URLs | Purchase/sales invoices, FSSAI/GST registrations, warranties, HR docs, event documents |
| **Application Code** | Private GitHub repo (`Ganachly/ganachly-os`) + Vercel `ganachly-os` (`prj_epq0nTTxDKJbiNFGR5HjiQ0JQCVk`) | Next.js 15 App Router · Fluid Compute · Region `bom1` | Stateless compute, migrations SQL, IaC (`vercel.json`, `.github/workflows/ci.yml`) |

---

## 2. Backup Strategy Matrix (Free Plan vs. Recommended Pro Plan)

> [!IMPORTANT]
> **Current Supabase Plan Notice**: The `ganachly-os` Supabase project is currently provisioned on the **Free plan**, which does **not** include automated daily physical backups or Point-in-Time Recovery (PITR). Before recording daily production accounting and GST records, either run the scheduled logical backup procedure below religiously or upgrade to **Supabase Pro** (which unlocks automated daily backups, optional PITR, and HaveIBeenPwned leaked-password protection).

| Tier | Database Backup Mechanism | Target RPO (Max Data Loss) | Target RTO (Recovery Time) | Recommendation |
|---|---|---|---|---|
| **Current (Supabase Free)** | Manual/scheduled logical `pg_dump` (`-Fc`) + encrypted offline copy + pre-migration dump | 24 hours (daily script) or 7 days (weekly) | 1–2 hours | Acceptable for initial setup & pilot; **always** run dump before any migration |
| **Supabase Pro (Daily Backups)** | Automated daily physical backups (7-day retention) + manual pre-release dumps | 24 hours | 15–30 minutes | Minimum recommended for live daily bakery accounting |
| **Supabase Pro + PITR Add-on** | Continuous WAL archiving + automated base backups | **2–5 minutes** | 15–30 minutes | Best for high-volume multi-outlet POS & GST compliance |

---

## 3. Logical Backup Procedure (Database + Storage)

### 3.1 Full Logical PostgreSQL Backup (`pg_dump`)
Never embed database passwords in Git or shell scripts. Retrieve the direct or session-pooler connection URI from **Supabase Dashboard → Project Settings → Database → Connection string** and store it strictly in a local, non-committed secret or password manager.

```powershell
# Set session-scoped connection URI (never commit or log)
$env:PGURI = "postgresql://postgres.<project-ref>:<DB_PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require"
$stamp = (Get-Date).ToUniversalTime().ToString("yyyyMMdd-HHmmss")
$outDir = "C:\Backups\ganachly-os"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# 1. Full custom-format dump of business data + schema + migrations table
pg_dump "$env:PGURI" `
  --format=custom `
  --no-owner `
  --no-privileges `
  --schema=public `
  --schema=private `
  --schema=supabase_migrations `
  --file="$outDir\ganachly-os-$stamp.dump"

# 2. Generate SHA-256 checksum for integrity verification
Get-FileHash "$outDir\ganachly-os-$stamp.dump" -Algorithm SHA256 |
  Out-File "$outDir\ganachly-os-$stamp.dump.sha256"

# 3. Clear session variable immediately
Remove-Item Env:PGURI
```

**Off-site retention policy**:
- Encrypt `.dump` archives (e.g., 7-Zip AES-256 / BitLocker / encrypted cloud drive) and keep at least:
  - 7 daily snapshots
  - 4 weekly snapshots
  - 12 monthly snapshots (aligned with Indian Financial Year `1 April – 31 March` audit requirements)
  - 1 permanent pre-migration snapshot before every schema release

### 3.2 Private Storage (`ganachly-private-docs`) Backup
Because `pg_dump` backs up document metadata (`public.documents`) and `storage.objects` catalog rows—not the raw binary files in object storage—export private files periodically using a server-side script authenticated with `SUPABASE_SERVICE_ROLE_KEY` (never in browser code) or Supabase Dashboard Storage export:
1. Export object inventory from `public.documents` (`id`, `storage_bucket`, `storage_path`, `mime_type`, `file_size_bytes`, `deleted_at`).
2. Download non-deleted objects from `ganachly-private-docs` into an encrypted folder matching the `storage_path` hierarchy (`<business_id>/<category>/<filename>`).
3. Verify file count matches active rows in `public.documents`.

---

## 4. Recovery Procedure (Step-by-Step)

### Option A — Point-in-Time / Managed Backup Restore (Supabase Pro)
1. Announce maintenance window and pause incoming POS/order writes if needed.
2. In **Supabase Dashboard → Database → Backups**, select the target daily backup or PITR timestamp (in UTC; convert from IST `UTC+05:30`).
3. Confirm restore and wait for project status to return to `ACTIVE_HEALTHY`.
4. Run the **Post-Restore Integrity Verification Checklist** (Section 5).

### Option B — Logical Restore from `.dump` File (Disaster Recovery / Free Plan)
1. **Verify checksum first**:
   ```powershell
   Get-FileHash "C:\Backups\ganachly-os\ganachly-os-<stamp>.dump" -Algorithm SHA256
   # Compare against ganachly-os-<stamp>.dump.sha256
   ```
2. **Provision a clean recovery target** (recommended: restore into a **new** staging/recovery Supabase project first rather than overwriting production in-place).
3. **Apply schema & restore data**:
   ```powershell
   pg_restore "$env:RECOVERY_PGURI" `
     --no-owner `
     --no-privileges `
     --clean `
     --if-exists `
     --single-transaction `
     "C:\Backups\ganachly-os\ganachly-os-<stamp>.dump"
   ```
4. **Re-provision private Storage bucket**: Ensure `ganachly-private-docs` exists with `public = false`, 15 MB size limit, and allowed MIME types, then re-upload archived binary files to their original `storage_path`.
5. **Re-link users if restoring into a new project**: Because `auth.users` lives in Supabase Auth, recreate/import accounts cleanly and verify `public.profiles` and `public.user_roles` map to the restored `auth.users.id` UUIDs (never leave orphaned owner profiles).
6. **Point Vercel environment variables** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) to the recovered project and redeploy.

---

## 5. Post-Restore Integrity Verification Checklist

Execute these read-only checks before resuming live bakery operations:

1. **Migration ledger check**:
   ```sql
   SELECT count(*) AS applied_migrations
   FROM supabase_migrations.schema_migrations;
   -- Expected: 17 (matching supabase/migrations/202612240001–0017)
   ```
2. **RLS & security invariant check**:
   ```sql
   SELECT count(*) AS tables_without_rls
   FROM pg_tables
   WHERE schemaname = 'public' AND rowsecurity = false;
   -- Expected: 0 (95/95 public tables have RLS enabled)
   ```
3. **Double-entry accounting trial balance check**:
   ```sql
   SELECT
     COALESCE(SUM(jel.debit_amount), 0) AS total_debits,
     COALESCE(SUM(jel.credit_amount), 0) AS total_credits,
     COALESCE(SUM(jel.debit_amount) - SUM(jel.credit_amount), 0) AS imbalance
   FROM public.journal_entry_lines jel
   JOIN public.journal_entries je ON je.id = jel.journal_entry_id
   WHERE je.status = 'posted';
   -- Expected: imbalance = 0
   ```
4. **Inventory ledger sanity check**:
   ```sql
   SELECT count(*) AS unflagged_negative_batches
   FROM public.inventory_batches
   WHERE quantity_on_hand < 0;
   -- Expected: 0 (unless negative stock was explicitly authorized and audited)
   ```
5. **Application health probe**:
   ```bash
   curl -sS https://os.ganachly.in/api/health
   # Expected: HTTP 200, "status": "ok", "database": { "status": "reachable" }
   ```
6. **End-to-end login & audit check**: Sign in as Owner (`hardikkush987@gmail.com`), verify `/dashboard`, `/orders`, `/finance/journals`, and `/audit-logs` load with expected historical records.

---

## 6. Backward-Compatible Migration & Rollback Policy

- **Forward-only, versioned SQL**: Every schema change must be committed as a new numbered migration in `supabase/migrations/`. Never make ad-hoc edits in the Supabase SQL Editor on production.
- **No destructive production drops**: Never drop tables or columns holding financial, GST, stock movement, or audit history without explicit owner approval and a verified archive backup.
- **Expand-and-contract pattern**: Add nullable columns/new tables first, deploy compatible application code, backfill safely, and only deprecate old structures in a subsequent release.
- **Application rollback**: If a Vercel deployment introduces a bug, roll back instantly in **Vercel Dashboard → Deployments → Instant Rollback** (or `vercel rollback <deployment-url>`). Because database migrations are kept backward-compatible, application rollbacks do not require destructive database rollbacks.
- **Quarterly restore drill**: Once per quarter (and before Indian FY closing on 31 March), restore the latest `.dump` into a temporary test project and run the Section 5 checklist to prove backups are genuinely recoverable.
