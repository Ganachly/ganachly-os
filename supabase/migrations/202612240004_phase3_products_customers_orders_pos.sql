-- Phase 3 Migration 0004: Products, Customers CRM, POS Shifts, Orders, Invoices, Payments & Refunds
-- Precision: NUMERIC(14,2) for INR money, NUMERIC(14,4) for quantities, NUMERIC(5,2) for GST rates.

create or replace function private.prevent_append_only_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception '% is append-only and cannot be updated or deleted.', tg_table_name;
end;
$$;

-- Document sequence counters (FY-scoped atomic invoice/order/payment/shift/refund numbers)
create table if not exists public.document_sequences (
  business_id uuid not null references public.businesses(id) on delete restrict,
  seq_key text not null,
  last_value bigint not null default 0 check (last_value >= 0),
  updated_at timestamptz not null default now(),
  primary key (business_id, seq_key)
);

-- =====================
-- 1. PRODUCTS & PRICING
-- =====================
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  name text not null,
  slug text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, slug)
);
create index if not exists product_categories_business_id_idx on public.product_categories (business_id);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  category_id uuid references public.product_categories(id) on delete set null,
  name text not null,
  sku text not null,
  description text not null default '',
  image_url text,
  selling_price numeric(14,2) not null check (selling_price >= 0),
  cost_price numeric(14,2) not null default 0 check (cost_price >= 0),
  gst_rate_percent numeric(5,2) not null default 5.00 check (gst_rate_percent >= 0 and gst_rate_percent <= 100),
  tax_inclusive boolean not null default true,
  hsn_sac_code text,
  unit text not null default 'pcs',
  is_available boolean not null default true,
  is_eggless boolean not null default true,
  is_customizable boolean not null default false,
  is_seasonal boolean not null default false,
  is_bundle boolean not null default false,
  prep_time_minutes integer not null default 0 check (prep_time_minutes >= 0),
  status text not null default 'active' check (status in ('active', 'draft', 'seasonal', 'discontinued')),
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, sku)
);
create index if not exists products_business_id_idx on public.products (business_id);
create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_created_by_idx on public.products (created_by);
create index if not exists products_status_avail_idx on public.products (business_id, status, is_available);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  sku text not null,
  price_override numeric(14,2) check (price_override is null or price_override >= 0),
  cost_override numeric(14,2) check (cost_override is null or cost_override >= 0),
  weight_grams numeric(10,2) check (weight_grams is null or weight_grams >= 0),
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, sku)
);
create index if not exists product_variants_business_id_idx on public.product_variants (business_id);
create index if not exists product_variants_product_id_idx on public.product_variants (product_id);

create table if not exists public.product_price_history (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete cascade,
  old_price numeric(14,2),
  new_price numeric(14,2) not null check (new_price >= 0),
  gst_rate_percent numeric(5,2),
  reason text not null default '',
  changed_by uuid references public.profiles(id) on delete set null,
  effective_from timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists product_price_history_business_id_idx on public.product_price_history (business_id);
create index if not exists product_price_history_product_id_idx on public.product_price_history (product_id, created_at desc);
create index if not exists product_price_history_variant_id_idx on public.product_price_history (variant_id);
create index if not exists product_price_history_changed_by_idx on public.product_price_history (changed_by);

create table if not exists public.product_addons (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  price numeric(14,2) not null default 0 check (price >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists product_addons_business_id_idx on public.product_addons (business_id);
create index if not exists product_addons_product_id_idx on public.product_addons (product_id);

create table if not exists public.product_bundle_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  bundle_product_id uuid not null references public.products(id) on delete cascade,
  component_product_id uuid not null references public.products(id) on delete restrict,
  quantity numeric(14,4) not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (bundle_product_id, component_product_id),
  check (bundle_product_id <> component_product_id)
);
create index if not exists product_bundle_items_business_id_idx on public.product_bundle_items (business_id);
create index if not exists product_bundle_items_component_id_idx on public.product_bundle_items (component_product_id);

-- =====================
-- 2. CUSTOMERS CRM
-- =====================
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  customer_code text not null,
  full_name text not null,
  phone text,
  email text,
  birthday date,
  anniversary date,
  source text not null default 'walk_in'
    check (source in ('walk_in', 'website', 'whatsapp', 'instagram', 'phone', 'event', 'referral', 'other')),
  preferences text not null default '',
  dietary_notes text not null default '',
  marketing_consent boolean not null default false,
  consent_recorded_at timestamptz,
  gstin text,
  state_code text not null default '06' check (char_length(state_code) = 2),
  loyalty_points numeric(14,2) not null default 0 check (loyalty_points >= 0),
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, customer_code)
);
create unique index if not exists customers_phone_uidx
  on public.customers (business_id, phone)
  where phone is not null and phone <> '';
create index if not exists customers_business_id_idx on public.customers (business_id);
create index if not exists customers_created_by_idx on public.customers (created_by);
create index if not exists customers_name_idx on public.customers (business_id, lower(full_name));

create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  customer_id uuid not null references public.customers(id) on delete cascade,
  label text not null default 'Home',
  address_line1 text not null,
  address_line2 text not null default '',
  city text not null default 'Faridabad',
  state text not null default 'Haryana',
  state_code text not null default '06' check (char_length(state_code) = 2),
  pincode text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customer_addresses_business_id_idx on public.customer_addresses (business_id);
create index if not exists customer_addresses_customer_id_idx on public.customer_addresses (customer_id);

create table if not exists public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  customer_id uuid not null references public.customers(id) on delete cascade,
  note text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists customer_notes_business_id_idx on public.customer_notes (business_id);
create index if not exists customer_notes_customer_id_idx on public.customer_notes (customer_id, created_at desc);
create index if not exists customer_notes_created_by_idx on public.customer_notes (created_by);

-- =====================================
-- 3. POS SHIFTS, ORDERS & PAYMENTS
-- =====================================
create table if not exists public.pos_shifts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  shift_number text not null,
  opened_by uuid not null references public.profiles(id) on delete restrict,
  closed_by uuid references public.profiles(id) on delete set null,
  status text not null default 'open' check (status in ('open', 'closed')),
  opening_cash numeric(14,2) not null default 0 check (opening_cash >= 0),
  expected_cash numeric(14,2) not null default 0,
  counted_cash numeric(14,2),
  cash_variance numeric(14,2),
  notes text not null default '',
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, shift_number)
);
create index if not exists pos_shifts_business_id_idx on public.pos_shifts (business_id, opened_at desc);
create index if not exists pos_shifts_location_id_idx on public.pos_shifts (location_id);
create index if not exists pos_shifts_opened_by_idx on public.pos_shifts (opened_by);
create index if not exists pos_shifts_closed_by_idx on public.pos_shifts (closed_by);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  order_number text not null,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name_snapshot text not null default 'Walk-in Customer',
  customer_phone_snapshot text not null default '',
  channel text not null default 'walk_in'
    check (channel in ('walk_in', 'website', 'whatsapp', 'instagram', 'phone', 'event', 'custom', 'pos')),
  order_status text not null default 'confirmed'
    check (order_status in (
      'enquiry', 'quotation', 'confirmed', 'awaiting_advance', 'accepted',
      'in_production', 'ready', 'out_for_delivery', 'completed', 'cancelled', 'refunded'
    )),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'partial', 'paid', 'refunded', 'partially_refunded')),
  accounting_status text not null default 'unposted'
    check (accounting_status in ('unposted', 'posted', 'reversed')),
  fulfillment_type text not null default 'counter'
    check (fulfillment_type in ('counter', 'pickup', 'delivery', 'event')),
  place_of_supply_state_code text not null default '06' check (char_length(place_of_supply_state_code) = 2),
  order_date timestamptz not null default now(),
  scheduled_date date,
  scheduled_time text,
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(14,2) not null default 0 check (discount_amount >= 0),
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  tax_amount numeric(14,2) not null default 0 check (tax_amount >= 0),
  packaging_charges numeric(14,2) not null default 0 check (packaging_charges >= 0),
  delivery_charges numeric(14,2) not null default 0 check (delivery_charges >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0),
  refunded_amount numeric(14,2) not null default 0 check (refunded_amount >= 0),
  balance_due numeric(14,2) generated always as (greatest(total_amount - paid_amount, 0)) stored,
  special_instructions text not null default '',
  internal_notes text not null default '',
  assigned_to uuid references public.profiles(id) on delete set null,
  pos_shift_id uuid references public.pos_shifts(id) on delete set null,
  idempotency_key text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, order_number)
);
create unique index if not exists orders_idempotency_uidx
  on public.orders (business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists orders_business_order_date_idx on public.orders (business_id, order_date desc);
create index if not exists orders_business_scheduled_idx on public.orders (business_id, scheduled_date);
create index if not exists orders_business_status_idx on public.orders (business_id, order_status);
create index if not exists orders_location_id_idx on public.orders (location_id);
create index if not exists orders_customer_id_idx on public.orders (customer_id);
create index if not exists orders_assigned_to_idx on public.orders (assigned_to);
create index if not exists orders_pos_shift_id_idx on public.orders (pos_shift_id);
create index if not exists orders_created_by_idx on public.orders (created_by);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name_snapshot text not null,
  sku_snapshot text not null default '',
  hsn_sac_snapshot text not null default '',
  unit_snapshot text not null default 'pcs',
  quantity numeric(14,4) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  unit_cost_snapshot numeric(14,2) not null default 0 check (unit_cost_snapshot >= 0),
  discount_amount numeric(14,2) not null default 0 check (discount_amount >= 0),
  gst_rate_percent numeric(5,2) not null default 0 check (gst_rate_percent >= 0 and gst_rate_percent <= 100),
  tax_inclusive boolean not null default true,
  taxable_amount numeric(14,2) not null default 0 check (taxable_amount >= 0),
  cgst_amount numeric(14,2) not null default 0 check (cgst_amount >= 0),
  sgst_amount numeric(14,2) not null default 0 check (sgst_amount >= 0),
  igst_amount numeric(14,2) not null default 0 check (igst_amount >= 0),
  tax_amount numeric(14,2) not null default 0 check (tax_amount >= 0),
  line_total numeric(14,2) not null default 0 check (line_total >= 0),
  customization_notes text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists order_items_business_id_idx on public.order_items (business_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);
create index if not exists order_items_variant_id_idx on public.order_items (variant_id);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete cascade,
  from_status text,
  to_status text not null,
  reason text not null default '',
  changed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists order_status_history_business_id_idx on public.order_status_history (business_id);
create index if not exists order_status_history_order_id_idx on public.order_status_history (order_id, created_at desc);
create index if not exists order_status_history_changed_by_idx on public.order_status_history (changed_by);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  invoice_number text not null,
  invoice_type text not null default 'tax_invoice' check (invoice_type in ('tax_invoice', 'pos_receipt', 'credit_note')),
  status text not null default 'issued' check (status in ('issued', 'void', 'credited')),
  invoice_date timestamptz not null default now(),
  place_of_supply_state_code text not null default '06' check (char_length(place_of_supply_state_code) = 2),
  taxable_amount numeric(14,2) not null default 0,
  cgst_amount numeric(14,2) not null default 0,
  sgst_amount numeric(14,2) not null default 0,
  igst_amount numeric(14,2) not null default 0,
  total_tax numeric(14,2) not null default 0,
  total_amount numeric(14,2) not null default 0,
  customer_snapshot jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, invoice_number)
);
create index if not exists invoices_business_id_idx on public.invoices (business_id, invoice_date desc);
create index if not exists invoices_location_id_idx on public.invoices (location_id);
create index if not exists invoices_order_id_idx on public.invoices (order_id);
create index if not exists invoices_customer_id_idx on public.invoices (customer_id);
create index if not exists invoices_created_by_idx on public.invoices (created_by);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  order_item_id uuid references public.order_items(id) on delete set null,
  description text not null,
  hsn_sac_code text not null default '',
  quantity numeric(14,4) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  gst_rate_percent numeric(5,2) not null default 0,
  taxable_amount numeric(14,2) not null default 0,
  cgst_amount numeric(14,2) not null default 0,
  sgst_amount numeric(14,2) not null default 0,
  igst_amount numeric(14,2) not null default 0,
  line_total numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists invoice_items_business_id_idx on public.invoice_items (business_id);
create index if not exists invoice_items_invoice_id_idx on public.invoice_items (invoice_id);
create index if not exists invoice_items_order_item_id_idx on public.invoice_items (order_item_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  pos_shift_id uuid references public.pos_shifts(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  payment_number text not null,
  payment_method text not null check (payment_method in ('cash', 'upi', 'card', 'bank_transfer', 'online_gateway', 'other')),
  payment_type text not null default 'payment' check (payment_type in ('advance', 'balance', 'pos_sale', 'payment')),
  amount numeric(14,2) not null check (amount > 0),
  reference_number text not null default '',
  notes text not null default '',
  received_at timestamptz not null default now(),
  received_by uuid references public.profiles(id) on delete set null,
  idempotency_key text,
  created_at timestamptz not null default now(),
  unique (business_id, payment_number)
);
create unique index if not exists payments_idempotency_uidx
  on public.payments (business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists payments_business_id_idx on public.payments (business_id, received_at desc);
create index if not exists payments_location_id_idx on public.payments (location_id);
create index if not exists payments_pos_shift_id_idx on public.payments (pos_shift_id);
create index if not exists payments_customer_id_idx on public.payments (customer_id);
create index if not exists payments_received_by_idx on public.payments (received_by);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  payment_id uuid not null references public.payments(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete restrict,
  invoice_id uuid references public.invoices(id) on delete set null,
  allocated_amount numeric(14,2) not null check (allocated_amount > 0),
  created_at timestamptz not null default now()
);
create index if not exists payment_allocations_business_id_idx on public.payment_allocations (business_id);
create index if not exists payment_allocations_payment_id_idx on public.payment_allocations (payment_id);
create index if not exists payment_allocations_order_id_idx on public.payment_allocations (order_id);
create index if not exists payment_allocations_invoice_id_idx on public.payment_allocations (invoice_id);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete restrict,
  payment_id uuid references public.payments(id) on delete set null,
  pos_shift_id uuid references public.pos_shifts(id) on delete set null,
  refund_number text not null,
  refund_method text not null check (refund_method in ('cash', 'upi', 'card', 'bank_transfer', 'store_credit', 'other')),
  amount numeric(14,2) not null check (amount > 0),
  reason text not null default '',
  processed_by uuid references public.profiles(id) on delete set null,
  idempotency_key text,
  processed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (business_id, refund_number)
);
create unique index if not exists refunds_idempotency_uidx
  on public.refunds (business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists refunds_business_id_idx on public.refunds (business_id, processed_at desc);
create index if not exists refunds_location_id_idx on public.refunds (location_id);
create index if not exists refunds_order_id_idx on public.refunds (order_id);
create index if not exists refunds_payment_id_idx on public.refunds (payment_id);
create index if not exists refunds_pos_shift_id_idx on public.refunds (pos_shift_id);
create index if not exists refunds_processed_by_idx on public.refunds (processed_by);

-- Customer feedback & loyalty ledger (now linked to orders)
create table if not exists public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '',
  channel text not null default 'walk_in',
  resolved boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customer_feedback_business_id_idx on public.customer_feedback (business_id, created_at desc);
create index if not exists customer_feedback_customer_id_idx on public.customer_feedback (customer_id);
create index if not exists customer_feedback_order_id_idx on public.customer_feedback (order_id);
create index if not exists customer_feedback_created_by_idx on public.customer_feedback (created_by);

create table if not exists public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  tx_type text not null check (tx_type in ('earn', 'redeem', 'adjust', 'expire')),
  points numeric(14,2) not null check (points <> 0),
  balance_after numeric(14,2) not null check (balance_after >= 0),
  reason text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists loyalty_transactions_business_id_idx on public.loyalty_transactions (business_id, created_at desc);
create index if not exists loyalty_transactions_customer_id_idx on public.loyalty_transactions (customer_id, created_at desc);
create index if not exists loyalty_transactions_order_id_idx on public.loyalty_transactions (order_id);
create index if not exists loyalty_transactions_created_by_idx on public.loyalty_transactions (created_by);

-- Updated-at triggers
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'product_categories',
    'products',
    'product_variants',
    'product_addons',
    'customers',
    'customer_addresses',
    'customer_feedback',
    'pos_shifts',
    'orders',
    'invoices'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function private.set_updated_at()',
      tbl, tbl
    );
  end loop;
end $$;

-- Append-only immutability triggers
drop trigger if exists trg_product_price_history_immutable on public.product_price_history;
create trigger trg_product_price_history_immutable
  before update or delete on public.product_price_history
  for each row execute function private.prevent_append_only_mutation();

drop trigger if exists trg_order_status_history_immutable on public.order_status_history;
create trigger trg_order_status_history_immutable
  before update or delete on public.order_status_history
  for each row execute function private.prevent_append_only_mutation();

drop trigger if exists trg_loyalty_transactions_immutable on public.loyalty_transactions;
create trigger trg_loyalty_transactions_immutable
  before update or delete on public.loyalty_transactions
  for each row execute function private.prevent_append_only_mutation();
