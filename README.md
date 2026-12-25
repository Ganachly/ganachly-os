# Ganachly OS

Production-ready, modular, multi-page bakery ERP and business management platform for **Ganachly** (eggless bakery, sole proprietorship, Faridabad, Haryana, India).

- **Currency & Locale**: INR (`₹`) · `Asia/Kolkata` (IST) · Indian Financial Year (`1 April – 31 March`)
- **Tax Regime**: Indian Regular GST (Haryana state code `06` default; configurable effective-dated CGST/SGST/IGST & HSN/SAC rates)
- **Target Domain**: `https://os.ganachly.in` (primary brand domain: `ganachly.in`)

---

## Architecture & Modules (21 Independent Business Modules)

Ganachly OS is built as a **true multi-page modular monolith** (114 compiled Next.js App Router routes) with strict ESLint module-boundary enforcement (`src/modules/<domain>`), per-module `error.tsx` / `loading.tsx` / `not-found.tsx` boundaries, decimal-safe arithmetic (`decimal.js`), and atomic PostgreSQL RPCs (`SECURITY INVOKER`).

| Domain | Key Routes | Highlights |
|---|---|---|
| **Dashboard** | `/dashboard` | Live permission-aware KPIs, 7 IST date presets, Recharts analytics, independent `WidgetErrorBoundary` isolation, customizable widget preferences |
| **Orders** | `/orders`, `/new`, `/[id]`, `/calendar`, `/returns`, `/analytics` | Multi-channel orders, GST & packaging/delivery math, 11-stage workflow, immutable price snapshots, advance/balance tracking, invoices & refunds |
| **POS & Billing** | `/pos`, `/transactions`, `/shifts`, `/refunds` | Touch-friendly counter/stall billing, split Cash/UPI/Card payments, shift cash reconciliation, IndexedDB offline queue + idempotent `/api/v1/pos/sync` |
| **Products** | `/products`, `/categories`, `/[id]`, `/pricing` | Eggless SKU catalogue, variants, add-ons, bundles, historical selling price ledger, GST/HSN configuration |
| **Customers CRM** | `/customers`, `/[id]`, `/loyalty`, `/feedback` | Profiles, addresses, dietary/allergy notes, LTV/repeat analytics, loyalty ledger, feedback tracking, CSV export |
| **Inventory** | `/inventory`, `/items`, `/categories`, `/batches`, `/movements`, `/adjustments`, `/expiry`, `/reports` | Immutable stock movement ledger, batch-level FEFO allocation, unit conversions, negative-stock guard, wastage & expiry write-offs |
| **Recipes & Costing** | `/recipes`, `/new`, `/[id]`, `/costing`, `/versions` | Versioned recipes, proportional batch scaling, auto-calculated ingredient/packaging/labour/overhead costing & gross margin |
| **Production** | `/production`, `/planning`, `/batches`, `/tasks`, `/quality`, `/wastage` | Order-driven & stock-replenishment plans, stock reservation, planned vs. actual consumption, QC checks & finished goods entry |
| **Purchasing** | `/purchases`, `/orders`, `/receiving`, `/suppliers`, `/invoices` | Suppliers, POs, Goods Receipt Notes (GRN → stock ledger), supplier invoices, payments & purchase returns |
| **Finance** | `/finance`, `/accounts`, `/transactions`, `/expenses`, `/income`, `/payments`, `/receivables`, `/payables`, `/journals`, `/reports`, `/profit-loss`, `/balance-sheet`, `/cash-flow` | Configurable Chart of Accounts, strict balanced double-entry journals (`Debits = Credits`), immutable posted entries with audited reversals, bank reconciliation, financial statements |
| **Indian GST** | `/gst`, `/sales-register`, `/purchase-register`, `/input-tax-credit`, `/output-tax`, `/gstr1`, `/gstr3b`, `/reconciliation` | Effective-dated CGST/SGST/IGST, ITC eligibility tracking, accountant-ready GSTR-1 & GSTR-3B working reports + CSV export (`/api/v1/exports/gst`) |
| **Events & Stalls** | `/events`, `/new`, `/[id]`, `/inventory`, `/settlement`, `/profitability` | Exhibition/stall stock transfer (not counted as sold until settled), event expenses, settlement & net profitability |
| **Employees** | `/employees`, `/[id]`, `/attendance`, `/shifts`, `/payroll`, `/tasks` | Staff directory, attendance, shifts, tasks, and strictly isolated payroll gated by `employees.payroll_view` (zero salary columns on `employees`) |
| **Assets & Equipment** | `/assets`, `/[id]`, `/maintenance`, `/depreciation` | Bakery equipment register (UNOX ovens, mixers, freezers, POS), maintenance schedules & straight-line depreciation posting |
| **Marketing** | `/marketing`, `/campaigns`, `/coupons`, `/analytics` | Campaigns, atomic coupon redemption (`rpc_redeem_coupon`), spend & ROI tracking |
| **Reports & BI** | `/reports`, `/sales`, `/products`, `/inventory`, `/production`, `/finance`, `/customers`, `/events` | 7 real-data BI suites with cash/accrual basis disclosures, print layouts & CSV/Excel BOM exports (`/api/v1/exports/reports`) |
| **AI Business Assistant** | `/ai-assistant` | Read-only, permission-aware Google Gemini assistant backed by real database queries; degrades gracefully if unconfigured |
| **Document Centre** | `/documents` | Private Supabase Storage bucket (`ganachly-private-docs`), deny-all-direct access, MIME/size validation & 120s signed URLs |
| **Notifications** | `/notifications` | Internal operational alerts (low stock, expiry, due payments, pending orders) with read/unread & preference controls |
| **Settings & RBAC** | `/settings`, `/business`, `/users`, `/roles`, `/tax`, `/integrations`, `/security` | Business profile, admin-only user provisioning, 9 built-in roles + custom roles (62 permissions), TOTP MFA & feature flags |
| **Audit Logs** | `/audit-logs` | Immutable database-enforced audit trail for sensitive business, financial, and security operations |

---

## Tech Stack

- **Frontend**: Next.js `15.5.31` (App Router), React `19`, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS v4, shadcn/ui (Radix), Lucide icons, Recharts, React Hook Form, Zod
- **Precision & Formatting**: `decimal.js` (currency & inventory quantities), `Asia/Kolkata` timezone helpers, Indian GST engine
- **Backend & Database**: Next.js Server Actions & Route Handlers, Supabase PostgreSQL `17` (`ap-south-1`), Supabase Auth, Private Supabase Storage
- **AI Integration**: Google Gemini (`gemini-2.5-flash` via server-only `GEMINI_API_KEY`)
- **Testing & CI**: Vitest, React Testing Library, jsdom, GitHub Actions ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml))

---

## Local Development Setup

### Prerequisites
- **Node.js `>= 22.0.0`** (tested on Node `26.15.1` / `npm 11.21.3`; Vercel runs Node `26.x`)
- A Supabase project with migrations `0001`–`0017` applied

### 1. Install Dependencies
```bash
npm install
```
*(On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd` and `npx.cmd`.)*

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` (never commit `.env.local`):
```bash
cp .env.example .env.local
```
Fill in your Supabase URL, publishable key, server-only `SUPABASE_SERVICE_ROLE_KEY`, and optional `GEMINI_API_KEY`.

### 3. Database Migrations & Owner Bootstrap
All 17 versioned SQL migrations live in [`supabase/migrations/`](./supabase/migrations/) (`202612240001` through `202612240017`). Never edit production schema outside migrations.

To invite/bootstrap the initial Owner account on a fresh environment (requires `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`):
```bash
npm run bootstrap:owner
```

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` (unauthenticated visitors redirect to `/login`; health check is available at `/api/health`).

---

## Testing & Quality Gates

Run all automated quality gates before committing or deploying:

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint + strict module boundary enforcement
npm run test        # Vitest unit, API, component & failure-isolation suite (33 files, 112 tests)
npm run build       # Production Next.js build (114 routes)
```

GitHub Actions automatically runs these exact four gates on every push and pull request to `main` via [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).

---

## Environment Variables Reference

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public | Yes | Canonical URL (`http://localhost:3000` locally, `https://os.ganachly.in` in production) |
| `NEXT_PUBLIC_APP_NAME` | Public | Yes | Display name (`Ganachly OS`) |
| `NEXT_PUBLIC_DEFAULT_TIMEZONE` | Public | Yes | Display timezone (`Asia/Kolkata`) |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | Public | Yes | ISO currency (`INR`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes | Supabase project REST URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Yes | Supabase publishable key (`sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Secret** | Yes | Admin user provisioning & privileged server Route Handlers (never expose to browser) |
| `GEMINI_API_KEY` | **Server Secret** | Optional | Google Gemini API key for `/ai-assistant` (ERP runs normally if omitted) |
| `GEMINI_MODEL` | Server Config | Optional | Gemini model ID (default: `gemini-2.5-flash`) |
| `LOG_LEVEL` | Server Config | Optional | Structured log level (`debug` \| `info` \| `warn` \| `error`) |

---

## Security Highlights

- **Zero Public Registration**: Admin-only account creation via server-only `/api/v1/admin/users` + TOTP MFA support.
- **Database Defense-in-Depth**: **95/95** public tables enforce PostgreSQL RLS, `0` anonymous table/RPC grants, `0` public `SECURITY DEFINER` functions, and immutable audit/accounting triggers.
- **HTTP Hardening**: Strict production `Content-Security-Policy` (no `'unsafe-eval'`), `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `poweredByHeader: false`.
- **Rate Limiting**: Per-route throttling (`429` + `Retry-After`) on `/api/v1/ai-assistant/query`, `/api/v1/documents/upload`, `/api/v1/admin/users`, and `/api/v1/pos/sync`.
- **Private Storage**: Deny-all-direct bucket `ganachly-private-docs` with RBAC-gated uploads and 120-second signed URLs.

---

## Documentation Index

- [Architecture Overview](docs/architecture.md)
- [Route Map](docs/route-map.md)
- [Database ERD](docs/database-erd.md)
- [Module Dependency DAG](docs/module-dependencies.md)
- [Security Plan](docs/security-plan.md)
- [Phase 8 QA & Security Report](docs/qa-report.md)
- [Production Deployment Guide](docs/deployment-guide.md)
- [Backup & Recovery Runbook](docs/backup-and-recovery.md)
- [Implementation Checklist](docs/implementation-checklist.md)
- [Project Status](docs/project-status.md)
