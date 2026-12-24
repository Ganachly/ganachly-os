# Ganachly OS — Route Map

## Public / Auth Routes (`src/app/(auth)/`)
- `/login` — Email/password login (no public registration)
- `/forgot-password` — Request password reset link
- `/reset-password` — Set new password via recovery token

## ERP Application Routes (`src/app/(app)/`)
Every top-level module folder includes `page.tsx`, `error.tsx`, `loading.tsx`, and `not-found.tsx`.

| Module | Routes | Target Phase |
|---|---|---|
| **Dashboard** | `/dashboard` | Phase 1 shell → Phase 7 live widgets |
| **Orders** | `/orders`, `/orders/new`, `/orders/[id]`, `/orders/calendar`, `/orders/returns`, `/orders/analytics` | Phase 3 |
| **POS** | `/pos`, `/pos/transactions`, `/pos/shifts`, `/pos/refunds` | Phase 3 |
| **Products** | `/products`, `/products/categories`, `/products/[id]`, `/products/pricing` | Phase 3 |
| **Customers** | `/customers`, `/customers/[id]`, `/customers/loyalty`, `/customers/feedback` | Phase 3 |
| **Inventory** | `/inventory`, `/inventory/items`, `/inventory/categories`, `/inventory/batches`, `/inventory/movements`, `/inventory/adjustments`, `/inventory/expiry`, `/inventory/reports` | Phase 4 |
| **Recipes** | `/recipes`, `/recipes/new`, `/recipes/[id]`, `/recipes/costing`, `/recipes/versions` | Phase 4 |
| **Production** | `/production`, `/production/planning`, `/production/batches`, `/production/tasks`, `/production/quality`, `/production/wastage` | Phase 4 |
| **Purchases** | `/purchases`, `/purchases/orders`, `/purchases/receiving`, `/purchases/suppliers`, `/purchases/invoices` | Phase 5 |
| **Finance** | `/finance`, `/finance/accounts`, `/finance/transactions`, `/finance/expenses`, `/finance/income`, `/finance/payments`, `/finance/receivables`, `/finance/payables`, `/finance/journals`, `/finance/reports`, `/finance/profit-loss`, `/finance/balance-sheet`, `/finance/cash-flow` | Phase 5 |
| **GST** | `/gst`, `/gst/sales-register`, `/gst/purchase-register`, `/gst/input-tax-credit`, `/gst/output-tax`, `/gst/gstr1`, `/gst/gstr3b`, `/gst/reconciliation` | Phase 5 |
| **Events** | `/events`, `/events/new`, `/events/[id]`, `/events/inventory`, `/events/settlement`, `/events/profitability` | Phase 6 |
| **Employees** | `/employees`, `/employees/[id]`, `/employees/attendance`, `/employees/shifts`, `/employees/payroll`, `/employees/tasks` | Phase 6 |
| **Assets** | `/assets`, `/assets/[id]`, `/assets/maintenance`, `/assets/depreciation` | Phase 6 |
| **Marketing** | `/marketing`, `/marketing/campaigns`, `/marketing/coupons`, `/marketing/analytics` | Phase 7 |
| **Reports** | `/reports`, `/reports/sales`, `/reports/products`, `/reports/inventory`, `/reports/production`, `/reports/finance`, `/reports/customers`, `/reports/events` | Phase 7 |
| **AI Assistant** | `/ai-assistant` | Phase 7 (Google Gemini, read-only) |
| **Documents** | `/documents` | Phase 7 (Private Supabase Storage) |
| **Notifications** | `/notifications` | Phase 7 |
| **Settings** | `/settings`, `/settings/business`, `/settings/users`, `/settings/roles`, `/settings/tax`, `/settings/integrations`, `/settings/security` | Phase 2 (users/roles/security) & Phase 7 (full config) |
| **Audit Logs** | `/audit-logs` | Phase 2 |

## API Endpoints (`src/app/api/`)
- `GET /api/health` — Live app + Supabase connectivity health check (Phase 1)
- `GET /api/v1/search?q=` — Permission-aware global search (Phase 1 navigation index → expanded per module in Phases 2–7)
