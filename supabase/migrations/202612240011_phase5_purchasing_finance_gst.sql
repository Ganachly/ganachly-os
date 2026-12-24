-- Phase 5 Migration 0011: Purchasing, Double-Entry Finance & Indian GST
-- 19 relational tables with explicit FK indexes, NUMERIC precision, and immutability triggers.

-- ============================================================
-- A. PURCHASING TABLES (9)
-- ============================================================

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  supplier_code text not null,
  name text not null,
  contact_person text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default 'Haryana',
  state_code text not null default '06',
  gstin text not null default '',
  pan text not null default '',
  payment_terms_days int not null default 0 check (payment_terms_days >= 0),
  bank_name text not null default '',
  bank_account_number text not null default '',
  bank_ifsc text not null default '',
  product_categories text[] not null default '{}',
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, supplier_code)
);

create index if not exists idx_suppliers_business_id on public.suppliers(business_id);

create table if not exists public.purchase_requisitions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  req_number text not null,
  requested_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  required_by_date date,
  status text not null default 'draft' check (
    status in ('draft', 'submitted', 'approved', 'converted', 'rejected', 'cancelled')
  ),
  notes text not null default '',
  requested_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, req_number)
);

create index if not exists idx_purchase_requisitions_business_id on public.purchase_requisitions(business_id);
create index if not exists idx_purchase_requisitions_location_id on public.purchase_requisitions(location_id);
create index if not exists idx_purchase_requisitions_requested_by on public.purchase_requisitions(requested_by);
create index if not exists idx_purchase_requisitions_approved_by on public.purchase_requisitions(approved_by);

create table if not exists public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  requisition_id uuid references public.purchase_requisitions(id) on delete set null,
  po_number text not null,
  order_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  expected_date date,
  status text not null default 'draft' check (
    status in ('draft', 'approved', 'sent', 'partially_received', 'received', 'cancelled')
  ),
  supplier_state_code text not null default '06',
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(14,2) not null default 0 check (discount_amount >= 0),
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  tax_amount numeric(14,2) not null default 0 check (tax_amount >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  payment_terms_days int not null default 0 check (payment_terms_days >= 0),
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, po_number)
);

create unique index if not exists uq_purchase_orders_idempotency
  on public.purchase_orders(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_purchase_orders_business_id on public.purchase_orders(business_id);
create index if not exists idx_purchase_orders_location_id on public.purchase_orders(location_id);
create index if not exists idx_purchase_orders_supplier_id on public.purchase_orders(supplier_id);
create index if not exists idx_purchase_orders_requisition_id on public.purchase_orders(requisition_id);
create index if not exists idx_purchase_orders_created_by on public.purchase_orders(created_by);
create index if not exists idx_purchase_orders_approved_by on public.purchase_orders(approved_by);

create table if not exists public.purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  purchase_order_id uuid not null references public.purchase_orders(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  item_name_snapshot text not null,
  sku_snapshot text not null default '',
  hsn_sac_code text not null default '',
  ordered_qty numeric(14,4) not null check (ordered_qty > 0),
  received_qty numeric(14,4) not null default 0 check (received_qty >= 0),
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  gst_rate_percent numeric(5,2) not null default 0 check (gst_rate_percent >= 0 and gst_rate_percent <= 100),
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  line_total numeric(14,2) not null default 0 check (line_total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_po_items_business_id on public.purchase_order_items(business_id);
create index if not exists idx_po_items_po_id on public.purchase_order_items(purchase_order_id);
create index if not exists idx_po_items_item_id on public.purchase_order_items(inventory_item_id);
create index if not exists idx_po_items_unit_id on public.purchase_order_items(unit_id);

create table if not exists public.goods_receipts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  purchase_order_id uuid references public.purchase_orders(id) on delete set null,
  grn_number text not null,
  received_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  challan_number text not null default '',
  qc_status text not null default 'passed' check (qc_status in ('pending', 'passed', 'partial', 'rejected')),
  status text not null default 'posted' check (status in ('posted', 'cancelled')),
  notes text not null default '',
  received_by uuid references public.profiles(id) on delete set null,
  idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, grn_number)
);

create unique index if not exists uq_goods_receipts_idempotency
  on public.goods_receipts(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_goods_receipts_business_id on public.goods_receipts(business_id);
create index if not exists idx_goods_receipts_location_id on public.goods_receipts(location_id);
create index if not exists idx_goods_receipts_supplier_id on public.goods_receipts(supplier_id);
create index if not exists idx_goods_receipts_po_id on public.goods_receipts(purchase_order_id);
create index if not exists idx_goods_receipts_received_by on public.goods_receipts(received_by);

create table if not exists public.goods_receipt_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  goods_receipt_id uuid not null references public.goods_receipts(id) on delete cascade,
  purchase_order_item_id uuid references public.purchase_order_items(id) on delete set null,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  received_qty numeric(14,4) not null check (received_qty > 0),
  accepted_qty numeric(14,4) not null default 0 check (accepted_qty >= 0),
  rejected_qty numeric(14,4) not null default 0 check (rejected_qty >= 0),
  unit_cost numeric(14,4) not null default 0 check (unit_cost >= 0),
  batch_number text not null default '',
  manufacturing_date date,
  expiry_date date,
  stock_movement_id uuid references public.stock_movements(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_grn_items_business_id on public.goods_receipt_items(business_id);
create index if not exists idx_grn_items_grn_id on public.goods_receipt_items(goods_receipt_id);
create index if not exists idx_grn_items_po_item_id on public.goods_receipt_items(purchase_order_item_id);
create index if not exists idx_grn_items_item_id on public.goods_receipt_items(inventory_item_id);
create index if not exists idx_grn_items_unit_id on public.goods_receipt_items(unit_id);
create index if not exists idx_grn_items_stock_mov_id on public.goods_receipt_items(stock_movement_id);

-- ============================================================
-- B. FINANCE & DOUBLE-ENTRY ACCOUNTING TABLES (8)
-- ============================================================

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  code text not null,
  name text not null,
  account_type text not null check (
    account_type in ('asset', 'liability', 'equity', 'revenue', 'cogs', 'expense', 'other_income', 'tax')
  ),
  account_subtype text not null default '',
  normal_balance text not null check (normal_balance in ('debit', 'credit')),
  parent_account_id uuid references public.accounts(id) on delete set null,
  is_system boolean not null default false,
  is_active boolean not null default true,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, code)
);

create index if not exists idx_accounts_business_id on public.accounts(business_id);
create index if not exists idx_accounts_parent_id on public.accounts(parent_account_id);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  entry_number text not null,
  entry_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  status text not null default 'posted' check (status in ('draft', 'posted', 'reversed')),
  source_type text not null default 'manual' check (
    source_type in (
      'manual', 'sale', 'payment', 'refund', 'purchase_invoice',
      'supplier_payment', 'expense', 'adjustment', 'reversal', 'opening'
    )
  ),
  source_id uuid,
  reference_number text not null default '',
  narration text not null,
  total_debit numeric(14,2) not null default 0 check (total_debit >= 0),
  total_credit numeric(14,2) not null default 0 check (total_credit >= 0),
  reversed_entry_id uuid references public.journal_entries(id) on delete restrict,
  reversal_reason text not null default '',
  idempotency_key text,
  posted_by uuid references public.profiles(id) on delete set null,
  posted_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, entry_number),
  check (status <> 'posted' or (total_debit = total_credit and total_debit > 0))
);

create unique index if not exists uq_journal_entries_idempotency
  on public.journal_entries(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_journal_entries_business_id on public.journal_entries(business_id);
create index if not exists idx_journal_entries_location_id on public.journal_entries(location_id);
create index if not exists idx_journal_entries_reversed_id on public.journal_entries(reversed_entry_id);
create index if not exists idx_journal_entries_posted_by on public.journal_entries(posted_by);
create index if not exists idx_journal_entries_date on public.journal_entries(business_id, entry_date desc);

create table if not exists public.journal_entry_lines (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  journal_entry_id uuid not null references public.journal_entries(id) on delete restrict,
  account_id uuid not null references public.accounts(id) on delete restrict,
  line_number int not null check (line_number > 0),
  description text not null default '',
  debit_amount numeric(14,2) not null default 0 check (debit_amount >= 0),
  credit_amount numeric(14,2) not null default 0 check (credit_amount >= 0),
  created_at timestamptz not null default now(),
  check ((debit_amount > 0 and credit_amount = 0) or (credit_amount > 0 and debit_amount = 0))
);

create index if not exists idx_je_lines_business_id on public.journal_entry_lines(business_id);
create index if not exists idx_je_lines_entry_id on public.journal_entry_lines(journal_entry_id);
create index if not exists idx_je_lines_account_id on public.journal_entry_lines(account_id);

create table if not exists public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  account_name text not null,
  account_kind text not null check (account_kind in ('cash', 'bank', 'upi', 'payment_gateway')),
  bank_name text not null default '',
  account_number_masked text not null default '',
  ifsc_code text not null default '',
  upi_id text not null default '',
  ledger_account_id uuid references public.accounts(id) on delete set null,
  opening_balance numeric(14,2) not null default 0,
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, account_name)
);

create index if not exists idx_bank_accounts_business_id on public.bank_accounts(business_id);
create index if not exists idx_bank_accounts_ledger_id on public.bank_accounts(ledger_account_id);

create table if not exists public.bank_transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  bank_account_id uuid not null references public.bank_accounts(id) on delete restrict,
  txn_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  direction text not null check (direction in ('in', 'out')),
  amount numeric(14,2) not null check (amount > 0),
  reference_number text not null default '',
  description text not null default '',
  source_type text not null default 'manual',
  source_id uuid,
  is_reconciled boolean not null default false,
  reconciled_at timestamptz,
  reconciled_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bank_txns_business_id on public.bank_transactions(business_id);
create index if not exists idx_bank_txns_bank_account_id on public.bank_transactions(bank_account_id);
create index if not exists idx_bank_txns_reconciled_by on public.bank_transactions(reconciled_by);

create table if not exists public.reconciliations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  bank_account_id uuid not null references public.bank_accounts(id) on delete restrict,
  statement_date date not null,
  statement_closing_balance numeric(14,2) not null default 0,
  book_closing_balance numeric(14,2) not null default 0,
  difference_amount numeric(14,2) generated always as (statement_closing_balance - book_closing_balance) stored,
  status text not null default 'draft' check (status in ('draft', 'reconciled')),
  notes text not null default '',
  reconciled_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reconciliations_business_id on public.reconciliations(business_id);
create index if not exists idx_reconciliations_bank_account_id on public.reconciliations(bank_account_id);
create index if not exists idx_reconciliations_reconciled_by on public.reconciliations(reconciled_by);

-- Remaining Purchasing tables linking to Finance journal_entries & bank_accounts
create table if not exists public.supplier_invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  purchase_order_id uuid references public.purchase_orders(id) on delete set null,
  goods_receipt_id uuid references public.goods_receipts(id) on delete set null,
  internal_bill_number text not null,
  supplier_invoice_number text not null,
  invoice_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  due_date date,
  supplier_gstin text not null default '',
  supplier_state_code text not null default '06',
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  tax_amount numeric(14,2) not null default 0 check (tax_amount >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0),
  balance_due numeric(14,2) generated always as (greatest(total_amount - paid_amount, 0)) stored,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'partial', 'paid', 'void')),
  itc_eligibility text not null default 'pending_review' check (itc_eligibility in ('eligible', 'ineligible', 'pending_review')),
  itc_reason text not null default '',
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  notes text not null default '',
  idempotency_key text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, internal_bill_number)
);

create unique index if not exists uq_supplier_invoices_idempotency
  on public.supplier_invoices(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_supplier_invoices_business_id on public.supplier_invoices(business_id);
create index if not exists idx_supplier_invoices_location_id on public.supplier_invoices(location_id);
create index if not exists idx_supplier_invoices_supplier_id on public.supplier_invoices(supplier_id);
create index if not exists idx_supplier_invoices_po_id on public.supplier_invoices(purchase_order_id);
create index if not exists idx_supplier_invoices_grn_id on public.supplier_invoices(goods_receipt_id);
create index if not exists idx_supplier_invoices_journal_id on public.supplier_invoices(journal_entry_id);
create index if not exists idx_supplier_invoices_created_by on public.supplier_invoices(created_by);
create index if not exists idx_supplier_invoices_date on public.supplier_invoices(business_id, invoice_date desc);

create table if not exists public.supplier_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  supplier_invoice_id uuid references public.supplier_invoices(id) on delete set null,
  payment_number text not null,
  payment_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  amount numeric(14,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('cash', 'upi', 'bank_transfer', 'card', 'cheque', 'other')),
  reference_number text not null default '',
  bank_account_id uuid references public.bank_accounts(id) on delete set null,
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  notes text not null default '',
  idempotency_key text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (business_id, payment_number)
);

create unique index if not exists uq_supplier_payments_idempotency
  on public.supplier_payments(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_supplier_payments_business_id on public.supplier_payments(business_id);
create index if not exists idx_supplier_payments_supplier_id on public.supplier_payments(supplier_id);
create index if not exists idx_supplier_payments_invoice_id on public.supplier_payments(supplier_invoice_id);
create index if not exists idx_supplier_payments_bank_id on public.supplier_payments(bank_account_id);
create index if not exists idx_supplier_payments_journal_id on public.supplier_payments(journal_entry_id);
create index if not exists idx_supplier_payments_created_by on public.supplier_payments(created_by);

create table if not exists public.purchase_returns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  supplier_invoice_id uuid references public.supplier_invoices(id) on delete set null,
  return_number text not null,
  return_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  quantity numeric(14,4) not null check (quantity > 0),
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  unit_cost numeric(14,4) not null default 0 check (unit_cost >= 0),
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  reason text not null default '',
  stock_movement_id uuid references public.stock_movements(id) on delete set null,
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, return_number)
);

create index if not exists idx_purchase_returns_business_id on public.purchase_returns(business_id);
create index if not exists idx_purchase_returns_location_id on public.purchase_returns(location_id);
create index if not exists idx_purchase_returns_supplier_id on public.purchase_returns(supplier_id);
create index if not exists idx_purchase_returns_invoice_id on public.purchase_returns(supplier_invoice_id);
create index if not exists idx_purchase_returns_item_id on public.purchase_returns(inventory_item_id);
create index if not exists idx_purchase_returns_unit_id on public.purchase_returns(unit_id);
create index if not exists idx_purchase_returns_stock_mov_id on public.purchase_returns(stock_movement_id);
create index if not exists idx_purchase_returns_journal_id on public.purchase_returns(journal_entry_id);
create index if not exists idx_purchase_returns_created_by on public.purchase_returns(created_by);

create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  slug text not null,
  default_account_id uuid references public.accounts(id) on delete set null,
  description text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, slug)
);

create index if not exists idx_expense_categories_business_id on public.expense_categories(business_id);
create index if not exists idx_expense_categories_account_id on public.expense_categories(default_account_id);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  expense_number text not null,
  expense_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  category_id uuid not null references public.expense_categories(id) on delete restrict,
  vendor_name text not null default '',
  supplier_id uuid references public.suppliers(id) on delete set null,
  vendor_gstin text not null default '',
  invoice_number text not null default '',
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  gst_rate_percent numeric(5,2) not null default 0 check (gst_rate_percent >= 0 and gst_rate_percent <= 100),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  tax_amount numeric(14,2) not null default 0 check (tax_amount >= 0),
  total_amount numeric(14,2) not null check (total_amount > 0),
  payment_method text not null default 'upi' check (
    payment_method in ('cash', 'upi', 'bank_transfer', 'card', 'cheque', 'payable', 'other')
  ),
  payment_status text not null default 'paid' check (payment_status in ('paid', 'unpaid')),
  itc_eligibility text not null default 'not_applicable' check (
    itc_eligibility in ('eligible', 'ineligible', 'not_applicable')
  ),
  is_recurring boolean not null default false,
  recurrence_interval text not null default '',
  approval_status text not null default 'approved' check (approval_status in ('approved', 'pending', 'rejected')),
  description text not null default '',
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  idempotency_key text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, expense_number)
);

create unique index if not exists uq_expenses_idempotency
  on public.expenses(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_expenses_business_id on public.expenses(business_id);
create index if not exists idx_expenses_location_id on public.expenses(location_id);
create index if not exists idx_expenses_category_id on public.expenses(category_id);
create index if not exists idx_expenses_supplier_id on public.expenses(supplier_id);
create index if not exists idx_expenses_journal_id on public.expenses(journal_entry_id);
create index if not exists idx_expenses_created_by on public.expenses(created_by);
create index if not exists idx_expenses_date on public.expenses(business_id, expense_date desc);

-- ============================================================
-- C. INDIAN GST TABLES (2)
-- ============================================================

create table if not exists public.tax_rates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  hsn_sac_code text not null default '',
  rate_percent numeric(5,2) not null check (rate_percent >= 0 and rate_percent <= 100),
  supply_category text not null default 'goods' check (supply_category in ('goods', 'services')),
  effective_from date not null default '2026-04-01',
  effective_to date,
  is_default boolean not null default false,
  is_active boolean not null default true,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tax_rates_business_id on public.tax_rates(business_id);

create table if not exists public.gst_returns_working (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  return_type text not null check (return_type in ('GSTR1', 'GSTR3B')),
  period_month int not null check (period_month between 1 and 12),
  period_year int not null check (period_year between 2020 and 2100),
  financial_year text not null,
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'exported')),
  total_outward_taxable numeric(14,2) not null default 0,
  total_output_cgst numeric(14,2) not null default 0,
  total_output_sgst numeric(14,2) not null default 0,
  total_output_igst numeric(14,2) not null default 0,
  total_eligible_itc_cgst numeric(14,2) not null default 0,
  total_eligible_itc_sgst numeric(14,2) not null default 0,
  total_eligible_itc_igst numeric(14,2) not null default 0,
  net_tax_payable numeric(14,2) not null default 0,
  notes text not null default '',
  generated_by uuid references public.profiles(id) on delete set null,
  generated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, return_type, period_year, period_month)
);

create index if not exists idx_gst_returns_business_id on public.gst_returns_working(business_id);
create index if not exists idx_gst_returns_generated_by on public.gst_returns_working(generated_by);

-- ============================================================
-- D. TRIGGERS: updated_at, append-only immutability, journal guard
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'suppliers', 'purchase_requisitions', 'purchase_orders', 'purchase_order_items',
    'goods_receipts', 'goods_receipt_items', 'supplier_invoices', 'purchase_returns',
    'accounts', 'journal_entries', 'expense_categories', 'expenses',
    'bank_accounts', 'bank_transactions', 'reconciliations',
    'tax_rates', 'gst_returns_working'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function private.set_updated_at()',
      tbl, tbl
    );
  end loop;
end $$;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['journal_entry_lines', 'supplier_payments'] loop
    execute format('drop trigger if exists trg_%I_immutable on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_immutable before update or delete on public.%I for each row execute function private.prevent_append_only_mutation()',
      tbl, tbl
    );
  end loop;
end $$;

-- Strictly guard posted/reversed journal_entries: no deletes ever, only posted->reversed transition
create or replace function private.guard_journal_entry_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'Journal entries cannot be deleted; post an audited reversal entry instead.';
  end if;

  if old.status in ('posted', 'reversed') then
    -- Only allow transitioning posted -> reversed with a non-empty reversal_reason
    if old.status = 'posted'
       and new.status = 'reversed'
       and length(trim(coalesce(new.reversal_reason, ''))) >= 5
       and new.business_id = old.business_id
       and new.entry_number = old.entry_number
       and new.entry_date = old.entry_date
       and new.narration = old.narration
       and new.total_debit = old.total_debit
       and new.total_credit = old.total_credit
       and new.source_type = old.source_type
    then
      return new;
    end if;

    raise exception 'Posted journal entries are immutable. Use rpc_reverse_journal_entry with an audit reason.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_journal_entries_guard on public.journal_entries;
create trigger trg_journal_entries_guard
  before update or delete on public.journal_entries
  for each row execute function private.guard_journal_entry_mutation();
