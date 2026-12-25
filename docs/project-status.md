# Ganachly OS — Project Status

Last updated: **2026-12-25 (Phase 7 Completed)**

| Phase | Status | Notes |
|---|---|---|
| Phase 0 — Discovery & Planning | **Completed** | Architecture, route map, ERD, module DAG, security plan documented in `docs/`. |
| Phase 1 — Foundation | **Completed & Verified** | Next.js 15.5.31 + TS strict + Tailwind v4 + 21 module contracts + 102 routes + core libs. |
| Phase 2 — Auth, DB & RBAC | **Completed & Verified** | 13 core tables, 9 roles, 62 perms, RLS verified, Settings & immutable Audit Logs. |
| Phase 3 — Core Business | **Completed & Verified** | 21 new tables (migrations `0004`–`0007`), 7 atomic `SECURITY INVOKER` RPCs, live ACID+RLS+idempotency test passed (`PHASE3_TESTS_PASSED_ROLLBACK`). Products, Customers CRM (+ CSV export), Orders, POS (+ shifts, split payments & IndexedDB offline queue), upgraded global search. |
| Phase 4 — Bakery Operations | **Completed & Verified** | 20 new tables (migrations `0008`–`0010`), 4 atomic `SECURITY INVOKER` RPCs, live FEFO+negative-stock+idempotency+snapshot+RBAC test passed (`PHASE4_TESTS_PASSED_ROLLBACK`). Inventory ledger (8 routes), versioned Recipes & Costing (5 routes), Production & Kitchen/QC/Wastage (6 routes). |
| Phase 5 — Purchasing, Finance & GST | **Completed & Verified** | 19 new tables (migrations `0011`–`0013`), 6 atomic `SECURITY INVOKER` RPCs, live journal-balance+immutability+reversal+GRN+ITC+RBAC test passed (`PHASE5_TESTS_PASSED_ROLLBACK`). Purchasing (5 routes), Finance double-entry (13 routes), Indian GST (8 routes + `/settings/tax` + `/api/v1/exports/gst`), upgraded global search (`suppliers`, `purchase_orders`, `expenses`). Typecheck 0, lint 0, 20/20 test files (69/69 tests), build (107 routes) & 8/8 smoke checks passed. |
| Phase 6 — Events, Employees & Assets | **Completed & Verified** | 14 new tables (migrations `0014`–`0015`), 3 atomic `SECURITY INVOKER` RPCs, live stock-transfer+settlement+payroll-RBAC+SLM-depreciation+immutability test passed (`PHASE6_TESTS_PASSED_ROLLBACK`). Events & stalls (6 routes), Employees & restricted payroll (6 routes; zero salary columns on `employees`), Assets & equipment (4 routes), upgraded global search (`events`, `employees`, `assets`). Typecheck 0, lint 0, 23/23 test files (78/78 tests), clean build (110 routes) & smoke checks passed. |
| Phase 7 — Intelligence & Admin | **Completed & Verified** | 8 new tables (migrations `0016`–`0017`, 95 total public tables), private Storage bucket `ganachly-private-docs` (deny-all-direct; 120s signed URLs via server handlers), atomic `rpc_redeem_coupon` RPC. Live permission-aware Dashboard (7 IST filters, Recharts, independent error boundaries, customizable widgets), 7 BI Report suites (+ CSV/Excel/Print), read-only Google Gemini AI Assistant (`/ai-assistant` + graceful unconfigured fallback), Document Centre (`/documents`), Notification Centre (`/notifications`), Marketing & Coupons (`/marketing/**`), Feature Flags Manager on `/settings/integrations`, upgraded global search (`campaigns`, `coupons`, `documents`). Typecheck 0, lint 0, 29/29 test files (96/96 tests), clean build (114 routes) & smoke checks passed. |
| Phase 8 — Quality Assurance | **Next** | Full automated test & security verification across all 25 mandatory workflows. |
| Phase 9 — Deployment Preparation | **Not Started** | GitHub, Vercel, `os.ganachly.in`, production smoke tests. |

## Environment & External Services
- **Supabase Project**: `ganachly-os` (`ieickdjwiwberphrhvjr`) in `ap-south-1` — Status: `ACTIVE_HEALTHY` (`reachable`, `adminKeyConfigured: true`)
- **Database Migrations Applied**:
  - Phase 2: `0001_phase2_core_auth_rbac_tables`, `0002_phase2_rls_and_helpers`, `0003_phase2_seed_ganachly_rbac`
  - Phase 3: `0004_phase3_products_customers_orders_pos`, `0005_phase3_rls_and_atomic_rpcs`, `0006_phase3_seed_default_categories`, `0007_phase3_fix_rpc_create_order_variant`
  - Phase 4: `0008_phase4_inventory_recipes_production`, `0009_phase4_rls_and_bakery_rpcs`, `0010_phase4_seed_units_and_categories`
  - Phase 5: `0011_phase5_purchasing_finance_gst`, `0012_phase5_rls_and_accounting_rpcs`, `0013_phase5_seed_coa_expenses_tax`
  - Phase 6: `0014_phase6_events_employees_assets`, `0015_phase6_rls_and_ops_rpcs`
  - Phase 7: `0016_phase7_marketing_documents_notifications_dashboard`, `0017_phase7_rls_storage_and_rpcs`
- **Accepted Free-Plan Advisory**: `auth_leaked_password_protection` (WARN) — HaveIBeenPwned leaked password protection requires a Supabase Pro plan; noted as accepted risk until plan upgrade (MFA & strict admin-only account creation remain active).
- **Optional Secret**: `GEMINI_API_KEY` not yet set in `.env.local` (AI Assistant gracefully shows Preview/Setup mode; all ERP modules operate normally).

## Phase 7 Verification Summary
- `supabase_mcp:get_advisors` (`security`): **0 DB/RLS lints** (1 accepted Free-plan external Auth WARN `auth_leaked_password_protection`)
- `supabase_mcp:get_advisors` (`performance`): **0 FK/RLS warnings** (`unused_index, INFO` only)
- Live PostgreSQL ACID + coupon cap/limit + restricted employee doc RLS + user-isolated dashboard prefs + append-only trigger test (rolled back): **PASS (`PHASE7_TESTS_PASSED_ROLLBACK`)**, 0 leftover rows
- `npm run typecheck`: **PASS (0 errors)**
- `npm run lint`: **PASS (0 errors, 0 warnings)**
- `npm run test`: **PASS (29 test files, 96/96 tests)**
- Clean `npm run build`: **PASS (114 routes)**
- Smoke tests: `/dashboard`, `/reports`, `/reports/sales`, `/reports/finance`, `/marketing`, `/documents`, `/notifications`, `/ai-assistant` → `307` to `/login?next=...`; `GET /api/v1/exports/reports?report=sales`, `POST /api/v1/ai-assistant/query`, `POST /api/v1/documents/upload` → `401`; live `/api/health` → `200` (`database.status: "reachable"`).
