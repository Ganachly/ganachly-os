# Ganachly OS — Project Status

Last updated: **2026-12-25 (Phase 9 Deployment Preparation Completed)**

| Phase | Status | Notes |
|---|---|---|
| Phase 0 — Discovery & Planning | **Completed** | Architecture, route map, ERD, module DAG, security plan documented in `docs/`. |
| Phase 1 — Foundation | **Completed & Verified** | Next.js 15.5.31 + TS strict + Tailwind v4 + 21 module contracts + 102 routes + core libs. |
| Phase 2 — Auth, DB & RBAC | **Completed & Verified** | 13 core tables, 9 roles, 62 perms, RLS verified, Settings & immutable Audit Logs. |
| Phase 3 — Core Business | **Completed & Verified** | 21 new tables (migrations `0004`–`0007`), 7 atomic `SECURITY INVOKER` RPCs, live ACID+RLS+idempotency test passed (`PHASE3_TESTS_PASSED_ROLLBACK`). Products, Customers CRM (+ CSV export), Orders, POS (+ shifts, split payments & IndexedDB offline queue), upgraded global search. |
| Phase 4 — Bakery Operations | **Completed & Verified** | 20 new tables (migrations `0008`–`0010`), 4 atomic `SECURITY INVOKER` RPCs, live FEFO+negative-stock+idempotency+snapshot+RBAC test passed (`PHASE4_TESTS_PASSED_ROLLBACK`). Inventory ledger (8 routes), versioned Recipes & Costing (5 routes), Production & Kitchen/QC/Wastage (6 routes). |
| Phase 5 — Purchasing, Finance & GST | **Completed & Verified** | 19 new tables (migrations `0011`–`0013`), 6 atomic `SECURITY INVOKER` RPCs, live journal-balance+immutability+reversal+GRN+ITC+RBAC test passed (`PHASE5_TESTS_PASSED_ROLLBACK`). Purchasing (5 routes), Finance double-entry (13 routes), Indian GST (8 routes + `/settings/tax` + `/api/v1/exports/gst`), upgraded global search (`suppliers`, `purchase_orders`, `expenses`). |
| Phase 6 — Events, Employees & Assets | **Completed & Verified** | 14 new tables (migrations `0014`–`0015`), 3 atomic `SECURITY INVOKER` RPCs, live stock-transfer+settlement+payroll-RBAC+SLM-depreciation+immutability test passed (`PHASE6_TESTS_PASSED_ROLLBACK`). Events & stalls (6 routes), Employees & restricted payroll (6 routes; zero salary columns on `employees`), Assets & equipment (4 routes), upgraded global search (`events`, `employees`, `assets`). |
| Phase 7 — Intelligence & Admin | **Completed & Verified** | 8 new tables (migrations `0016`–`0017`, 95 total public tables), private Storage bucket `ganachly-private-docs` (deny-all-direct; 120s signed URLs via server handlers), atomic `rpc_redeem_coupon` RPC. Live permission-aware Dashboard (7 IST filters, Recharts, independent error boundaries, customizable widgets), 7 BI Report suites (+ CSV/Excel/Print), read-only Google Gemini AI Assistant (`/ai-assistant` + graceful unconfigured fallback), Document Centre (`/documents`), Notification Centre (`/notifications`), Marketing & Coupons (`/marketing/**`), Feature Flags Manager on `/settings/integrations`, upgraded global search (`campaigns`, `coupons`, `documents`). |
| Phase 8 — Quality Assurance | **Completed & Verified** | CSP hardening (no `unsafe-eval` in prod), API rate limiting (`src/lib/rate-limit.ts` on 4 sensitive routes), mobile table overflow audit (all wrapped), failure-isolation component tests, documents API/RLS/429 tests, order edge-case tests, live rolled-back 25-workflow cross-module PostgreSQL E2E + RBAC test (`PHASE8_E2E_DB_PASSED_ROLLBACK`). 95/95 tables RLS enabled, 0 anon grants, 0 DB/RLS lints. See `docs/qa-report.md`. |
| Phase 9 — Deployment Preparation | **Prepared (Pending Owner Live Cutover)** | Provisioned Vercel project `ganachly-os` (`prj_epq0nTTxDKJbiNFGR5HjiQ0JQCVk`, `bom1` Mumbai + Fluid Compute + Node `26.x`), created `vercel.json`, `.github/workflows/ci.yml`, `docs/deployment-guide.md`, `docs/backup-and-recovery.md`, updated `README.md`, `docs/security-plan.md`, `package.json` (`engines.node >=22.0.0`), and `.env.example`. Pending 4 owner-executed live cutover steps: (1) create private GitHub repo & push `main`, (2) configure all 10 Vercel env vars (8 Config + 2 Secrets) & connect Git repo, (3) attach `os.ganachly.in` + add GoDaddy CNAME & Supabase Auth redirect URLs, (4) deploy & run live `https://os.ganachly.in` smoke test. |

## Environment & External Services
- **Supabase Project**: `ganachly-os` (`ieickdjwiwberphrhvjr`) in `ap-south-1` — Status: `ACTIVE_HEALTHY` (PostgreSQL `17.12`, `reachable`, `adminKeyConfigured: true`, `geminiConfigured: true`)
- **Vercel Project**: `ganachly-os` (`prj_epq0nTTxDKJbiNFGR5HjiQ0JQCVk`) on team `team_nITCmSakDT1e2zDwyHeMtYJc` (Hobby) — Framework: `nextjs`, Node: `26.x`, Fluid Compute: `true`, Default Region: `bom1` (Mumbai)
- **Custom Domain**: `os.ganachly.in` (parent `ganachly.in` verified on Vercel; GoDaddy DNS `ns43.domaincontrol.com` / `ns44.domaincontrol.com`; recommended CNAME `cname.vercel-dns.com.`, fallback A `76.76.21.21` — attachment & DNS record pending owner cutover)
- **Database Migrations Applied (17/17)**:
  - Phase 2: `0001_phase2_core_auth_rbac_tables`, `0002_phase2_rls_and_helpers`, `0003_phase2_seed_ganachly_rbac`
  - Phase 3: `0004_phase3_products_customers_orders_pos`, `0005_phase3_rls_and_atomic_rpcs`, `0006_phase3_seed_default_categories`, `0007_phase3_fix_rpc_create_order_variant`
  - Phase 4: `0008_phase4_inventory_recipes_production`, `0009_phase4_rls_and_bakery_rpcs`, `0010_phase4_seed_units_and_categories`
  - Phase 5: `0011_phase5_purchasing_finance_gst`, `0012_phase5_rls_and_accounting_rpcs`, `0013_phase5_seed_coa_expenses_tax`
  - Phase 6: `0014_phase6_events_employees_assets`, `0015_phase6_rls_and_ops_rpcs`
  - Phase 7: `0016_phase7_marketing_documents_notifications_dashboard`, `0017_phase7_rls_storage_and_rpcs`
- **Accepted Free-Plan Advisories**:
  - `auth_leaked_password_protection` (WARN) — Requires Supabase Pro plan (MFA & admin-only account creation active).
  - Automated daily physical backups / PITR — Requires Supabase Pro plan (manual/scheduled logical `pg_dump` documented in `docs/backup-and-recovery.md`).

## Phase 9 Final Verification Summary
- See QA matrix in [docs/qa-report.md](./qa-report.md), deployment steps in [docs/deployment-guide.md](./deployment-guide.md), and DR runbook in [docs/backup-and-recovery.md](./backup-and-recovery.md).
- `npm run typecheck`: **PASS (0 errors)**
- `npm run lint`: **PASS (0 errors, 0 warnings)**
- `npm run test`: **PASS (33 test files, 112/112 tests)**
- Clean `npm run build`: **PASS (114 routes)**
- Local production server `/api/health`: **PASS (HTTP 200, `database.status: "reachable"`, `supabaseConfigured: true`, `adminKeyConfigured: true`, `geminiConfigured: true`)**
- Tracked secrets scan & `.env.local` ignore check: **PASS (0 secrets tracked)**
- Live hosted `https://os.ganachly.in` smoke test: **Pending owner live cutover** (GitHub push → Vercel Git link + 10 env vars + domain attach → GoDaddy CNAME + Supabase Auth redirect URLs).
