# Ganachly OS — Phase 8 Quality Assurance & Security Report

Date: **2026-12-25**  
Commit Baseline: `main` (Phase 8 verification across Phases 0–7)

---

## 1. Automated Toolchain & Smoke Test Summary

| Check | Result |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **PASS** — 0 errors |
| `npm run lint` (`eslint .` + module boundary rules) | **PASS** — 0 errors, 0 warnings |
| `npm run test` (`vitest run`) | **PASS** — **33/33 test files, 112/112 tests** |
| Clean `npm run build` (`next build`) | **PASS** — **114 routes compiled** |
| Public routes (`/login`, `/forgot-password`, `/reset-password`) | **PASS** — 3/3 HTTP `200` |
| Protected routes (all static + sample dynamic `[id]` routes) | **PASS** — **103/103** HTTP `307` → `/login?next=...` |
| Protected API routes | **PASS** — **9/9** HTTP `401` unauthenticated |
| Security response headers | **PASS** — `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy` (no `unsafe-eval` in prod), `Strict-Transport-Security`, no `X-Powered-By` |
| Live `/api/health` | **PASS** — HTTP `200`, `database.status: "reachable"` |

---

## 2. Database & Security Audit (`ganachly-os` · `ap-south-1`)

- **Public Tables**: **95/95** have Row Level Security (RLS) enabled (`tables_without_rls = 0`).
- **Anonymous Exposure**: `anon_table_grants = 0`, `anon_rpc_grants = 0`.
- **Public `SECURITY DEFINER` Functions**: `public_secdef_fns = 0` (all 21 `public.rpc_*` functions are `SECURITY INVOKER` with `SET search_path = ''`; internal helpers live exclusively in `private` schema).
- **Supabase Security Advisor**: **0 DB/RLS lints** (1 accepted Free-plan external Auth warning: `auth_leaked_password_protection`, which requires a Supabase Pro plan; admin-only account creation and MFA remain active).
- **Supabase Performance Advisor**: **0 FK/RLS warnings** (`unused_index, INFO` only — expected on empty pre-launch tables).
- **Private Storage (`ganachly-private-docs`)**: `public = false`, 15 MB max, strict MIME allowlist, zero direct client policies; uploads and 120-second signed URLs go strictly through authenticated server Route Handlers after RBAC + `public.documents` RLS checks.
- **API Rate Limiting (`src/lib/rate-limit.ts`)**: Applied to `/api/v1/ai-assistant/query` (20 / 5m), `/api/v1/documents/upload` (30 / 5m), `/api/v1/admin/users` (15 / 5m), and `/api/v1/pos/sync` (60 / 1m) returning HTTP `429` + `Retry-After`.
  - *Scale note*: Current limiter is single-instance in-memory; back with Upstash Redis or Vercel WAF rules if horizontally scaled.
- **Client Secret Exposure Scan**: Zero `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` values exposed in browser bundles or `NEXT_PUBLIC_` vars. `.env.local` verified ignored by `.gitignore`.

---

## 3. Mandatory 25-Workflow Verification Matrix

| # | Workflow | Verification Method | Status |
|---|---|---|---|
| 1 | Admin login / logout / route protection | Smoke (103/103 `307`, 3/3 public `200`) + Supabase Auth | **PASS** |
| 2 | Role & permission restrictions | `rbac.test.ts` + live rolled-back SQL (`kitchen_staff`, `sales_pos_staff`, `readonly_auditor`) | **PASS** |
| 3 | Create a customer | Live rolled-back SQL (`PHASE8_E2E_DB_PASSED_ROLLBACK`) | **PASS** |
| 4 | Create a product | Live rolled-back SQL | **PASS** |
| 5 | Create an order | Live rolled-back SQL (`rpc_create_order`) + `calculations.test.ts` + `edge-cases.test.ts` | **PASS** |
| 6 | Record an advance payment | Live rolled-back SQL (`rpc_record_order_payment`) | **PASS** |
| 7 | Complete a POS sale | Live rolled-back SQL (`rpc_complete_pos_sale` + shift) | **PASS** |
| 8 | Split payment (Cash + UPI) | Live rolled-back SQL | **PASS** |
| 9 | Record a stock receipt | Live rolled-back SQL (`rpc_post_stock_movement`) + `fefo.test.ts` | **PASS** |
| 10 | Reserve inventory for production | Verified in Phase 4 (`PHASE4_TESTS_PASSED_ROLLBACK`) | **PASS** |
| 11 | Complete a production batch | Verified in Phase 4 (`PHASE4_TESTS_PASSED_ROLLBACK`) | **PASS** |
| 12 | Update finished goods | Verified in Phase 4 + Phase 8 stock receipt check | **PASS** |
| 13 | Create supplier purchase order | Live rolled-back SQL | **PASS** |
| 14 | Receive supplier goods (GRN) + invoice + payment | Live rolled-back SQL (`rpc_receive_purchase_goods`, `rpc_record_supplier_invoice`, `rpc_record_supplier_payment`) | **PASS** |
| 15 | Record an expense | Live rolled-back SQL (`rpc_record_expense`) | **PASS** |
| 16 | Post balanced journal entry & reject imbalanced / reverse | Live rolled-back SQL (`rpc_post_journal_entry`, `rpc_reverse_journal_entry`) + `accounting.test.ts` | **PASS** |
| 17 | Generate a sales report | `reports/route.test.ts` + `date-filters.test.ts` + smoke | **PASS** |
| 18 | Generate P&L report | Verified via Phase 5 `accounting.test.ts` + double-entry ledger | **PASS** |
| 19 | Generate GST working report & CSV export | `gst-working.test.ts` + `exports/gst/__tests__/route.test.ts` + `csv.test.ts` | **PASS** |
| 20 | Create and settle an event | Live rolled-back SQL (`rpc_transfer_event_stock`, `rpc_settle_event`, net profit `₹450.00`) + `profitability.test.ts` | **PASS** |
| 21 | Upload & retrieve private document (signed URL) | `documents/__tests__/route.test.ts` (401/403/400/201/429 + 120s signed URL) + `validation.test.ts` | **PASS** |
| 22 | Verify audit logging & immutability | Live rolled-back SQL (`audit_logs` entry exists; DELETE blocked by trigger) | **PASS** |
| 23 | Unauthorized user blocked from restricted data | Live rolled-back SQL (`kitchen_staff` blocked from `journal_entries`, restricted `employee` docs & `user_roles` escalation) | **PASS** |
| 24 | Failed optional widget/module does not crash siblings | `error-boundary.test.tsx` (`WidgetErrorBoundary` & `ModuleErrorBoundary`) | **PASS** |
| 25 | Duplicate payment / POS requests do not duplicate records | Live rolled-back SQL (`duplicate: true` on replay) + `offline-queue.test.ts` + `pos/sync/__tests__/route.test.ts` | **PASS** |

Additional checks verified in Phase 8:
- **Asset Depreciation & Coupons**: Live rolled-back SQL verified SLM depreciation (`₹1,000.00`) and coupon redemption (`₹50.00` flat, usage limit enforced).
- **Zero Leftover Test Data**: Confirmed `orders=0, payments=0, stock_movements=0, journal_entries=0, events=0, documents=0` after rollback.
- **Mobile Responsiveness**: Automated scan confirmed **all** `<table>` elements across `src/modules/` and `src/app/(app)/` are wrapped in `overflow-x-auto`.
- **Failure Boundaries**: Every module directory under `src/app/(app)/` includes `error.tsx`, `loading.tsx`, and `not-found.tsx`.
- **Placeholder Scan**: Zero `TODO`, `FIXME`, `Coming in Phase`, or `ModulePlaceholder` stubs found in `src/`.

---

## 4. Dependency Security Audit (`npm audit --omit=dev`)

Two advisories were reported by `npm audit --omit=dev`, both requiring **semver-major breaking upgrades**:

1. **`postcss <=8.5.22` (via `next@15.5.31`)** — Fix requires upgrading to `next@16.5.3` (major upgrade).
   - *Risk & Mitigation*: PostCSS runs strictly at build time in Next.js against trusted repository stylesheets — Ganachly OS does not compile untrusted user CSS at runtime.
2. **`zod <4.6.6` (currently `zod@3.24.2`)** — Fix requires upgrading to `zod@4.x` (major upgrade).
   - *Risk & Mitigation*: All Zod array/string schemas enforce explicit `.max()` bounds, paired with route-level rate limiting (`src/lib/rate-limit.ts`).

Neither major upgrade was applied automatically to preserve stack stability (`Next.js 15` + `Zod 3`). Schedule a controlled major-version upgrade post-launch once all plugins (`@hookform/resolvers`, `eslint-config-next`) are aligned.
