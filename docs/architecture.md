# Ganachly OS — Architecture

Ganachly OS is a modular, multi-page bakery ERP built as a **modular monolith** on Next.js 15 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, and Supabase PostgreSQL (`ap-south-1`, Mumbai).

## Business Context

- **Business**: Ganachly (Sole Proprietorship, Eggless Bakery)
- **Location**: Faridabad, Haryana, India (GST State Code `06`)
- **Currency & Timezone**: INR (`₹`), `Asia/Kolkata`
- **Financial Year**: 1 April to 31 March
- **Tax Regime**: Regular Indian GST
- **Domains**: `ganachly.in` / `os.ganachly.in`

## Directory Layout

```text
src/
  app/
    (auth)/                 # /login, /forgot-password, /reset-password
    (app)/                  # Authenticated ERP shell + 21 module route groups
    api/
      health/               # App + DB connectivity health endpoint
      v1/                   # Versioned API handlers (search, POS sync, docs, exports, AI)
  modules/                  # Strict domain boundaries (21 modules)
    <module>/
      index.ts              # Public contract (only allowed cross-module entrypoint)
      types.ts              # (Phase 2+) Domain DTOs
      schemas.ts            # (Phase 2+) Zod validation schemas
      repository.ts         # (Phase 2+) Module-scoped DB queries
      service.ts            # (Phase 2+) Business rules, permissions, ACID RPCs, audit
      actions.ts            # (Phase 2+) Thin Server Actions
      components/           # (Phase 2+) Module UI
      hooks/                # (Phase 2+) Module client hooks
      __tests__/            # (Phase 2+) Unit, service & component tests
  components/
    ui/                     # shadcn/ui primitives styled to Ganachly palette
    layout/                 # AppShell, Sidebar, Topbar, Breadcrumbs, GlobalSearchDialog
    shared/                 # PageHeader, ModuleErrorBoundary, ModuleLoadingSkeleton, EmptyState
  lib/                      # Shared platform core (env, errors, logger, decimal, datetime, gst, feature-flags, supabase)
  config/                   # Business defaults & typed navigation/breadcrumb registry
  tests/                    # Vitest setup
docs/                       # Living architecture, ERD, security, checklist & status docs
```

## Core Guarantees

1. **Multi-Page Failure Isolation**: Every module root has its own `error.tsx`, `loading.tsx`, and `not-found.tsx`. Optional dashboard widgets render inside independent error boundaries.
2. **Module Boundaries**: ESLint `no-restricted-imports` forbids importing another module's internal `repository`, `service`, `actions`, or `schemas` directly. Cross-module calls go strictly through `@/modules/<name>`.
3. **Decimal-Safe Arithmetic**: All currency (`NUMERIC(14,2)`) and inventory quantity (`NUMERIC(14,4)`) math uses `decimal.js` on the server/client and `NUMERIC` in PostgreSQL.
4. **ACID Multi-Table Workflows (Phases 3–6)**: Critical operations (order creation, POS sale, payment allocation, stock movements, production completion, goods receipt, journal posting, event settlement) run inside PostgreSQL RPC transactions with row locks and idempotency keys.
5. **Single Source of Truth**:
   - Order created/confirmed ≠ cash received.
   - Purchase order ≠ stock received ≠ payable.
   - Event stall stock transfer ≠ sale until reconciled at settlement.
   - Posted journals, stock movements, order history, and audit logs are append-only.
6. **Future Multi-Outlet Readiness**: Every business table includes `business_id` (and `location_id` where relevant) for future expansion to multiple outlets, central kitchens, cafes, and warehouses.
