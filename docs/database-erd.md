# Ganachly OS — Database ERD (Planned Schema)

All business tables carry `id UUID PRIMARY KEY`, `business_id UUID NOT NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, and `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`. Outlet/warehouse/event-scoped tables also carry `location_id UUID`.

Schema migrations are applied phase by phase. **Phase 2 (13 tables) is applied & RLS-verified** on `ganachly-os` (`ap-south-1`).

## Applied & RLS-Verified Tables (Phase 2)
- `public.businesses` (1 row: `Ganachly`, Haryana `06`)
- `public.locations` (1 row: `FBD-MAIN`)
- `public.business_settings` (1 row)
- `public.profiles` (linked 1:1 to `auth.users`)
- `public.roles` (9 system roles + custom roles)
- `public.permissions` (62 granular permissions)
- `public.role_permissions` (209 mappings)
- `public.user_roles`
- `public.user_permissions` (explicit `allow`/`deny` overrides)
- `public.invitations` (pending Owner bootstrap: `hardikkush987@gmail.com`)
- `public.feature_flags` (18 module flags)
- `public.idempotency_keys`
- `public.audit_logs` (append-only immutable via trigger)
- Private helpers (`private` schema, `SECURITY DEFINER`, `SET search_path = ''`): `current_business_id()`, `is_active_user()`, `is_owner()`, `has_permission(text)`, `guard_profile_update()`, `handle_new_auth_user()`, `prevent_append_only_mutation()`, `next_doc_number(uuid, text, text)`

## Applied & RLS-Verified Tables (Phase 3 — Core Business)
- `public.document_sequences` (FY-scoped atomic counters)
- Products: `product_categories` (9 starter bakery categories seeded), `products`, `product_variants`, `product_price_history` (immutable), `product_addons`, `product_bundle_items`
- Customers: `customers`, `customer_addresses`, `customer_notes`, `customer_feedback`, `loyalty_transactions` (immutable)
- Orders & POS: `pos_shifts`, `orders` (generated `balance_due`), `order_items` (frozen snapshots), `order_status_history` (immutable), `invoices`, `invoice_items`, `payments`, `payment_allocations`, `refunds`
- Atomic `SECURITY INVOKER` RPCs: `rpc_create_order`, `rpc_record_order_payment`, `rpc_generate_order_invoice`, `rpc_complete_pos_sale`, `rpc_update_order_status`, `rpc_process_order_refund`, `rpc_adjust_loyalty_points`

## Applied & RLS-Verified Tables (Phase 4 — Bakery Operations)
- Inventory (9): `inventory_categories` (9 starter categories seeded), `inventory_units` (7 units seeded: `g`, `kg`, `ml`, `l`, `pcs`, `box`, `pack`), `unit_conversions` (`kg->g = 1000`, `l->ml = 1000`), `inventory_items`, `inventory_batches`, `stock_movements` (immutable append-only via trigger + partial unique `idempotency_key`), `stock_reservations`, `stock_counts`, `stock_count_items` (generated `variance_qty`)
- Recipes & Costing (5): `recipes`, `recipe_versions`, `recipe_ingredients`, `recipe_cost_snapshots` (immutable append-only via trigger), `recipe_cost_overrides` (immutable append-only via trigger, requires `recipes.cost_override`)
- Production & Wastage (6): `production_plans`, `production_batches`, `production_consumption` (generated `variance_qty`), `production_tasks`, `quality_checks`, `wastage_records`
- Atomic `SECURITY INVOKER` RPCs: `rpc_post_stock_movement`, `rpc_record_wastage`, `rpc_create_production_batch`, `rpc_complete_production_batch`

## Applied & RLS-Verified Tables (Phase 5 — Purchasing, Finance & Indian GST)
- Purchasing (9): `suppliers`, `purchase_requisitions`, `purchase_orders`, `purchase_order_items`, `goods_receipts`, `goods_receipt_items`, `supplier_invoices` (generated `balance_due`, separate `itc_eligibility`), `supplier_payments` (immutable append-only), `purchase_returns`
- Finance & Double-Entry Accounting (8): `accounts` (31 starter COA seeded), `journal_entries` (guarded immutable trigger allowing only `posted→reversed`), `journal_entry_lines` (immutable append-only, strict debit-xor-credit CHECK), `expense_categories` (12 seeded), `expenses`, `bank_accounts` (2 seeded), `bank_transactions`, `reconciliations` (generated `difference_amount`)
- Indian GST (2): `tax_rates` (5 configurable slabs seeded effective `2026-04-01`), `gst_returns_working`
- Private helper trigger: `private.guard_journal_entry_mutation()` (`SECURITY DEFINER`, `SET search_path = ''`)
- Atomic `SECURITY INVOKER` RPCs: `rpc_post_journal_entry`, `rpc_reverse_journal_entry`, `rpc_receive_purchase_goods`, `rpc_record_supplier_invoice`, `rpc_record_supplier_payment`, `rpc_record_expense`

## Applied & RLS-Verified Tables (Phase 6 — Events, Employees & Assets)
- Events & Stalls (5): `events`, `event_expenses`, `event_stock_transfers` (generated `closing_qty`, partial unique `idempotency_key`), `event_sales` (partial unique `idempotency_key`), `event_settlements` (append-only immutable via trigger, requires `events.settle`)
- Employees & Restricted Payroll (6): `employees` (zero salary columns), `employee_compensation` (strictly gated by `employees.payroll_view`), `employee_attendance`, `employee_shifts`, `employee_tasks`, `salary_records` (generated `net_payable`, strictly gated by `employees.payroll_view`)
- Assets & Equipment (3): `assets` (generated `current_book_value`), `asset_maintenance`, `asset_depreciation_entries` (append-only immutable via trigger, unique per asset/month)
- Atomic `SECURITY INVOKER` RPCs: `rpc_transfer_event_stock`, `rpc_settle_event`, `rpc_post_asset_depreciation`

## Applied & RLS-Verified Tables (Phase 7 — Intelligence & Administration)
- Marketing & Promotions (3): `campaigns` (`delivery_confirmed` default `false`), `coupons`, `coupon_redemptions` (append-only immutable via trigger)
- Private Documents (1): `documents` (restricted `employee` docs gated by `employees.payroll_view`; private Storage bucket `ganachly-private-docs` with zero direct client policies, served via 120s signed URLs from server Route Handlers)
- Notifications & Preferences (2): `notifications` (permission-filtered + partial unique `dedup_key`), `notification_preferences` (user-scoped)
- Dashboard & AI (2): `dashboard_preferences` (user-scoped `hidden_widgets` & `default_range`), `ai_query_logs` (append-only immutable via trigger)
- Atomic `SECURITY INVOKER` RPC: `rpc_redeem_coupon`

```mermaid
erDiagram
    businesses ||--o{ locations : has
    businesses ||--o{ profiles : employs
    businesses ||--o{ roles : defines
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : maps
    profiles ||--o{ user_roles : holds

    product_categories ||--o{ products : groups
    products ||--o{ product_variants : has
    products ||--o{ product_price_history : tracks
    products ||--o{ recipes : uses

    customers ||--o{ orders : places
    orders ||--o{ order_items : contains
    orders ||--o{ order_status_history : logs
    orders ||--o{ invoices : generates
    invoices ||--o{ invoice_items : details
    payments ||--o{ payment_allocations : settles
    orders ||--o{ payment_allocations : paid_by
    pos_shifts ||--o{ payments : collects

    inventory_categories ||--o{ inventory_items : groups
    inventory_items ||--o{ inventory_batches : stocked_in
    inventory_batches ||--o{ stock_movements : audited_by
    inventory_items ||--o{ stock_reservations : reserved_by

    recipes ||--o{ recipe_versions : versioned_as
    recipe_versions ||--o{ recipe_ingredients : requires
    inventory_items ||--o{ recipe_ingredients : supplies
    production_plans ||--o{ production_batches : schedules
    recipe_versions ||--o{ production_batches : produces
    production_batches ||--o{ production_consumption : consumes
    production_batches ||--o{ production_output : yields

    suppliers ||--o{ purchase_orders : receives
    purchase_orders ||--o{ purchase_order_items : lists
    purchase_orders ||--o{ goods_receipts : fulfilled_by
    goods_receipts ||--o{ goods_receipt_items : records
    suppliers ||--o{ supplier_invoices : bills
    supplier_invoices ||--o{ supplier_payments : settled_by

    accounts ||--o{ journal_entry_lines : debits_credits
    journal_entries ||--o{ journal_entry_lines : balances
    tax_rates ||--o{ tax_transactions : computes
    journal_entries ||--o{ tax_transactions : links
    expense_categories ||--o{ expenses : classifies
    bank_accounts ||--o{ bank_transactions : records

    events ||--o{ event_stock_transfers : receives
    events ||--o{ event_sales : records
    events ||--o{ event_expenses : incurs
    events ||--o{ event_settlements : settles

    employees ||--o{ attendance : logs
    employees ||--o{ salary_records : paid_via
    assets ||--o{ asset_maintenance : serviced_by
    campaigns ||--o{ coupons : issues
```

## Planned Numeric & Temporal Standards
- Currency values: `NUMERIC(14,2)` (INR)
- Inventory quantities & conversion ratios: `NUMERIC(14,4)`
- Tax rates: `NUMERIC(5,2)` (effective-dated)
- Timestamps: `TIMESTAMPTZ` stored in UTC, formatted in `Asia/Kolkata`
- Financial year: `1 April – 31 March`
