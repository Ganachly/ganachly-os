-- Phase 3 Migration 0005: FY Document Sequence Helper, Strict RLS Policies & Atomic SECURITY INVOKER RPCs

-- 1. Atomic FY-scoped document number generator inside private schema
create or replace function private.next_doc_number(
  p_business_id uuid,
  p_seq_key text,
  p_prefix text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now_ist date;
  v_fy_start int;
  v_fy_tag text;
  v_full_key text;
  v_next bigint;
begin
  if p_business_id is distinct from private.current_business_id() then
    raise exception 'Access denied for document sequence.';
  end if;

  v_now_ist := (now() at time zone 'Asia/Kolkata')::date;
  v_fy_start := case
    when extract(month from v_now_ist) >= 4 then extract(year from v_now_ist)::int
    else extract(year from v_now_ist)::int - 1
  end;
  v_fy_tag := right(v_fy_start::text, 2) || right((v_fy_start + 1)::text, 2);
  v_full_key := p_seq_key || '_' || v_fy_tag;

  insert into public.document_sequences (business_id, seq_key, last_value, updated_at)
  values (p_business_id, v_full_key, 1, now())
  on conflict (business_id, seq_key)
  do update set
    last_value = public.document_sequences.last_value + 1,
    updated_at = now()
  returning last_value into v_next;

  return upper(p_prefix) || '-' || v_fy_tag || '-' || lpad(v_next::text, 5, '0');
end;
$$;

revoke all on function private.next_doc_number(uuid, text, text) from public, anon;
grant execute on function private.next_doc_number(uuid, text, text) to authenticated;

-- 2. Revoke anon & grant authenticated base privileges
revoke all on
  public.document_sequences,
  public.product_categories, public.products, public.product_variants,
  public.product_price_history, public.product_addons, public.product_bundle_items,
  public.customers, public.customer_addresses, public.customer_notes,
  public.customer_feedback, public.loyalty_transactions,
  public.pos_shifts, public.orders, public.order_items, public.order_status_history,
  public.invoices, public.invoice_items, public.payments, public.payment_allocations, public.refunds
  from anon;

grant select, insert, update, delete on
  public.document_sequences,
  public.product_categories, public.products, public.product_variants,
  public.product_price_history, public.product_addons, public.product_bundle_items,
  public.customers, public.customer_addresses, public.customer_notes,
  public.customer_feedback, public.loyalty_transactions,
  public.pos_shifts, public.orders, public.order_items, public.order_status_history,
  public.invoices, public.invoice_items, public.payments, public.payment_allocations, public.refunds
  to authenticated;

-- 3. Enable RLS on every Phase 3 table
alter table public.document_sequences enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_price_history enable row level security;
alter table public.product_addons enable row level security;
alter table public.product_bundle_items enable row level security;
alter table public.customers enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.customer_notes enable row level security;
alter table public.customer_feedback enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.pos_shifts enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.payment_allocations enable row level security;
alter table public.refunds enable row level security;

-- document_sequences (scoped to active business members)
drop policy if exists document_sequences_select on public.document_sequences;
create policy document_sequences_select on public.document_sequences
  for select to authenticated using (business_id = (select private.current_business_id()));
drop policy if exists document_sequences_insert on public.document_sequences;
create policy document_sequences_insert on public.document_sequences
  for insert to authenticated with check (business_id = (select private.current_business_id()));
drop policy if exists document_sequences_update on public.document_sequences;
create policy document_sequences_update on public.document_sequences
  for update to authenticated
  using (business_id = (select private.current_business_id()))
  with check (business_id = (select private.current_business_id()));

-- Products policies
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'product_categories', 'products', 'product_variants', 'product_addons', 'product_bundle_items'
  ] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''products.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''products.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''products.manage''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''products.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_delete on public.%I', tbl, tbl);
    execute format(
      'create policy %I_delete on public.%I for delete to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''products.manage'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- product_price_history (append-only)
drop policy if exists product_price_history_select on public.product_price_history;
create policy product_price_history_select on public.product_price_history
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('products.view')));
drop policy if exists product_price_history_insert on public.product_price_history;
create policy product_price_history_insert on public.product_price_history
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('products.manage')));

-- Customers policies
do $$
declare
  tbl text;
begin
  foreach tbl in array array['customers', 'customer_addresses', 'customer_notes', 'customer_feedback'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''customers.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''customers.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''customers.manage''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''customers.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_delete on public.%I', tbl, tbl);
    execute format(
      'create policy %I_delete on public.%I for delete to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''customers.manage'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- loyalty_transactions (append-only)
drop policy if exists loyalty_transactions_select on public.loyalty_transactions;
create policy loyalty_transactions_select on public.loyalty_transactions
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('customers.view')));
drop policy if exists loyalty_transactions_insert on public.loyalty_transactions;
create policy loyalty_transactions_insert on public.loyalty_transactions
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('customers.manage')));

-- pos_shifts
drop policy if exists pos_shifts_select on public.pos_shifts;
create policy pos_shifts_select on public.pos_shifts
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('pos.view')) or (select private.has_permission('finance.view')))
  );
drop policy if exists pos_shifts_insert on public.pos_shifts;
create policy pos_shifts_insert on public.pos_shifts
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('pos.shift_manage')));
drop policy if exists pos_shifts_update on public.pos_shifts;
create policy pos_shifts_update on public.pos_shifts
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('pos.shift_manage')) or (select private.has_permission('pos.sell')))
  )
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('pos.shift_manage')) or (select private.has_permission('pos.sell')))
  );

-- orders / order_items / order_status_history
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.create')) or (select private.has_permission('pos.sell')))
  );
drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.edit'))
      or (select private.has_permission('orders.cancel'))
      or (select private.has_permission('orders.refund'))
      or (select private.has_permission('pos.sell'))
      or (select private.has_permission('pos.refund'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.edit'))
      or (select private.has_permission('orders.cancel'))
      or (select private.has_permission('orders.refund'))
      or (select private.has_permission('pos.sell'))
      or (select private.has_permission('pos.refund'))
    )
  );

drop policy if exists order_items_select on public.order_items;
create policy order_items_select on public.order_items
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists order_items_insert on public.order_items;
create policy order_items_insert on public.order_items
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.create')) or (select private.has_permission('pos.sell')))
  );

drop policy if exists order_status_history_select on public.order_status_history;
create policy order_status_history_select on public.order_status_history
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.view')) or (select private.has_permission('pos.view')))
  );
drop policy if exists order_status_history_insert on public.order_status_history;
create policy order_status_history_insert on public.order_status_history
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.create'))
      or (select private.has_permission('orders.edit'))
      or (select private.has_permission('orders.cancel'))
      or (select private.has_permission('orders.refund'))
      or (select private.has_permission('pos.sell'))
      or (select private.has_permission('pos.refund'))
    )
  );

-- invoices / invoice_items
drop policy if exists invoices_select on public.invoices;
create policy invoices_select on public.invoices
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists invoices_insert on public.invoices;
create policy invoices_insert on public.invoices
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.edit')) or (select private.has_permission('orders.create')) or (select private.has_permission('pos.sell')))
  );

drop policy if exists invoice_items_select on public.invoice_items;
create policy invoice_items_select on public.invoice_items
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists invoice_items_insert on public.invoice_items;
create policy invoice_items_insert on public.invoice_items
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.edit')) or (select private.has_permission('orders.create')) or (select private.has_permission('pos.sell')))
  );

-- payments / payment_allocations / refunds
drop policy if exists payments_select on public.payments;
create policy payments_select on public.payments
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists payments_insert on public.payments;
create policy payments_insert on public.payments
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.create')) or (select private.has_permission('orders.edit')) or (select private.has_permission('pos.sell')))
  );

drop policy if exists payment_allocations_select on public.payment_allocations;
create policy payment_allocations_select on public.payment_allocations
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
    )
  );
drop policy if exists payment_allocations_insert on public.payment_allocations;
create policy payment_allocations_insert on public.payment_allocations
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.create')) or (select private.has_permission('orders.edit')) or (select private.has_permission('pos.sell')))
  );

drop policy if exists refunds_select on public.refunds;
create policy refunds_select on public.refunds
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('orders.view'))
      or (select private.has_permission('pos.view'))
      or (select private.has_permission('finance.view'))
    )
  );
drop policy if exists refunds_insert on public.refunds;
create policy refunds_insert on public.refunds
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('orders.refund')) or (select private.has_permission('pos.refund')))
  );

-- ==========================================================
-- 4. ATOMIC SECURITY INVOKER RPC FUNCTIONS (ACID & IDEMPOTENT)
-- ==========================================================

-- Helper: create order with frozen items, GST breakdown, optional advance payment & audit log
create or replace function public.rpc_create_order(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_location_id uuid;
  v_supplier_state text;
  v_pos_state text;
  v_order_prefix text;
  v_order_number text;
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_order record;
  v_order_id uuid;
  v_customer_id uuid := nullif(coalesce(p_payload ->> 'customer_id', ''), '')::uuid;
  v_customer_name text := 'Walk-in Customer';
  v_customer_phone text := '';
  v_channel text := coalesce(nullif(p_payload ->> 'channel', ''), 'walk_in');
  v_order_status text := coalesce(nullif(p_payload ->> 'order_status', ''), 'confirmed');
  v_fulfillment text := coalesce(nullif(p_payload ->> 'fulfillment_type', ''), 'counter');
  v_discount numeric(14,2) := round(coalesce((p_payload ->> 'discount_amount')::numeric, 0), 2);
  v_packaging numeric(14,2) := round(coalesce((p_payload ->> 'packaging_charges')::numeric, 0), 2);
  v_delivery numeric(14,2) := round(coalesce((p_payload ->> 'delivery_charges')::numeric, 0), 2);
  v_advance numeric(14,2) := round(coalesce((p_payload ->> 'advance_amount')::numeric, 0), 2);
  v_advance_method text := coalesce(nullif(p_payload ->> 'advance_method', ''), 'upi');
  v_subtotal numeric(14,2) := 0;
  v_taxable_total numeric(14,2) := 0;
  v_cgst_total numeric(14,2) := 0;
  v_sgst_total numeric(14,2) := 0;
  v_igst_total numeric(14,2) := 0;
  v_tax_total numeric(14,2) := 0;
  v_grand_total numeric(14,2) := 0;
  v_item jsonb;
  v_items jsonb := p_payload -> 'items';
  v_line_qty numeric(14,4);
  v_line_price numeric(14,2);
  v_line_disc numeric(14,2);
  v_line_rate numeric(5,2);
  v_line_incl boolean;
  v_line_gross numeric(14,2);
  v_line_taxable numeric(14,2);
  v_line_tax numeric(14,2);
  v_line_cgst numeric(14,2);
  v_line_sgst numeric(14,2);
  v_line_igst numeric(14,2);
  v_prod record;
  v_var record;
  v_pay_number text;
  v_pay_id uuid;
  v_pay_status text := 'unpaid';
  v_paid numeric(14,2) := 0;
  v_pos_shift_id uuid := nullif(coalesce(p_payload ->> 'pos_shift_id', ''), '')::uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (private.has_permission('orders.create') or private.has_permission('pos.sell')) then
    raise exception 'Insufficient permission to create orders.';
  end if;
  if v_items is null or jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  if v_idempotency_key is not null then
    select id, order_number, total_amount, paid_amount, payment_status
    into v_existing_order
    from public.orders
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_order.id is not null then
      return jsonb_build_object(
        'duplicate', true,
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'total_amount', v_existing_order.total_amount,
        'paid_amount', v_existing_order.paid_amount,
        'payment_status', v_existing_order.payment_status
      );
    end if;
  end if;

  select default_gst_state_code, order_prefix
  into v_supplier_state, v_order_prefix
  from public.business_settings
  where business_id = v_business_id;

  v_pos_state := coalesce(nullif(p_payload ->> 'place_of_supply_state_code', ''), v_supplier_state, '06');
  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  if v_customer_id is not null then
    select full_name, coalesce(phone, '') into v_customer_name, v_customer_phone
    from public.customers
    where id = v_customer_id and business_id = v_business_id;
    if v_customer_name is null then
      raise exception 'Customer not found.';
    end if;
  else
    v_customer_name := coalesce(nullif(trim(p_payload ->> 'customer_name'), ''), 'Walk-in Customer');
    v_customer_phone := coalesce(trim(p_payload ->> 'customer_phone'), '');
  end if;

  v_order_number := private.next_doc_number(v_business_id, 'order', coalesce(v_order_prefix, 'ORD'));

  insert into public.orders (
    business_id, location_id, order_number, customer_id,
    customer_name_snapshot, customer_phone_snapshot,
    channel, order_status, payment_status, fulfillment_type,
    place_of_supply_state_code, scheduled_date, scheduled_time,
    special_instructions, internal_notes, pos_shift_id,
    idempotency_key, created_by
  )
  values (
    v_business_id, v_location_id, v_order_number, v_customer_id,
    v_customer_name, v_customer_phone,
    v_channel, v_order_status, 'unpaid', v_fulfillment,
    v_pos_state,
    nullif(p_payload ->> 'scheduled_date', '')::date,
    nullif(p_payload ->> 'scheduled_time', ''),
    coalesce(p_payload ->> 'special_instructions', ''),
    coalesce(p_payload ->> 'internal_notes', ''),
    v_pos_shift_id,
    v_idempotency_key,
    v_uid
  )
  returning id into v_order_id;

  -- Compute and insert each frozen line item
  for v_item in select * from jsonb_array_elements(v_items) loop
    v_line_qty := round((v_item ->> 'quantity')::numeric, 4);
    if v_line_qty <= 0 then
      raise exception 'Item quantity must be greater than zero.';
    end if;
    v_line_disc := round(coalesce((v_item ->> 'discount_amount')::numeric, 0), 2);

    select * into v_prod from public.products
    where id = (v_item ->> 'product_id')::uuid and business_id = v_business_id;
    if v_prod.id is null then
      raise exception 'Product not found.';
    end if;

    v_var := null;
    if nullif(coalesce(v_item ->> 'variant_id', ''), '') is not null then
      select * into v_var from public.product_variants
      where id = (v_item ->> 'variant_id')::uuid and product_id = v_prod.id and business_id = v_business_id;
    end if;

    v_line_price := coalesce(
      nullif(v_item ->> 'unit_price', '')::numeric,
      v_var.price_override,
      v_prod.selling_price
    );
    v_line_price := round(v_line_price, 2);
    v_line_rate := v_prod.gst_rate_percent;
    v_line_incl := v_prod.tax_inclusive;

    v_line_gross := greatest(round(v_line_price * v_line_qty, 2) - v_line_disc, 0);
    if v_line_incl then
      v_line_taxable := round(v_line_gross / (1 + v_line_rate / 100.0), 2);
      v_line_tax := round(v_line_gross - v_line_taxable, 2);
    else
      v_line_taxable := v_line_gross;
      v_line_tax := round(v_line_taxable * (v_line_rate / 100.0), 2);
      v_line_gross := round(v_line_taxable + v_line_tax, 2);
    end if;

    if v_supplier_state = v_pos_state then
      v_line_cgst := round(v_line_tax / 2.0, 2);
      v_line_sgst := round(v_line_tax - v_line_cgst, 2);
      v_line_igst := 0;
    else
      v_line_cgst := 0;
      v_line_sgst := 0;
      v_line_igst := v_line_tax;
    end if;

    insert into public.order_items (
      business_id, order_id, product_id, variant_id,
      product_name_snapshot, sku_snapshot, hsn_sac_snapshot, unit_snapshot,
      quantity, unit_price, unit_cost_snapshot, discount_amount,
      gst_rate_percent, tax_inclusive, taxable_amount,
      cgst_amount, sgst_amount, igst_amount, tax_amount, line_total,
      customization_notes
    )
    values (
      v_business_id, v_order_id, v_prod.id, v_var.id,
      case when v_var.id is not null then v_prod.name || ' (' || v_var.name || ')' else v_prod.name end,
      coalesce(v_var.sku, v_prod.sku),
      coalesce(v_prod.hsn_sac_code, ''),
      v_prod.unit,
      v_line_qty, v_line_price, coalesce(v_var.cost_override, v_prod.cost_price, 0), v_line_disc,
      v_line_rate, v_line_incl, v_line_taxable,
      v_line_cgst, v_line_sgst, v_line_igst, v_line_tax, v_line_gross,
      coalesce(v_item ->> 'customization_notes', '')
    );

    v_subtotal := v_subtotal + round(v_line_price * v_line_qty, 2) - v_line_disc;
    v_taxable_total := v_taxable_total + v_line_taxable;
    v_cgst_total := v_cgst_total + v_line_cgst;
    v_sgst_total := v_sgst_total + v_line_sgst;
    v_igst_total := v_igst_total + v_line_igst;
    v_tax_total := v_tax_total + v_line_tax;
  end loop;

  v_grand_total := greatest(round(v_taxable_total + v_tax_total - v_discount + v_packaging + v_delivery, 2), 0);

  if v_advance > v_grand_total then
    raise exception 'Advance payment cannot exceed order total.';
  end if;

  if v_advance > 0 then
    v_pay_number := private.next_doc_number(v_business_id, 'payment', 'PAY');
    insert into public.payments (
      business_id, location_id, pos_shift_id, customer_id,
      payment_number, payment_method, payment_type, amount,
      reference_number, received_by, idempotency_key
    )
    values (
      v_business_id, v_location_id, v_pos_shift_id, v_customer_id,
      v_pay_number, v_advance_method, 'advance', v_advance,
      coalesce(p_payload ->> 'advance_reference', ''), v_uid,
      case when v_idempotency_key is not null then v_idempotency_key || ':adv' else null end
    )
    returning id into v_pay_id;

    insert into public.payment_allocations (
      business_id, payment_id, order_id, allocated_amount
    ) values (
      v_business_id, v_pay_id, v_order_id, v_advance
    );

    v_paid := v_advance;
    v_pay_status := case when v_paid >= v_grand_total then 'paid' else 'partial' end;
  end if;

  update public.orders
  set
    subtotal = round(v_subtotal, 2),
    discount_amount = v_discount,
    taxable_amount = round(v_taxable_total, 2),
    cgst_amount = round(v_cgst_total, 2),
    sgst_amount = round(v_sgst_total, 2),
    igst_amount = round(v_igst_total, 2),
    tax_amount = round(v_tax_total, 2),
    packaging_charges = v_packaging,
    delivery_charges = v_delivery,
    total_amount = v_grand_total,
    paid_amount = v_paid,
    payment_status = v_pay_status
  where id = v_order_id;

  insert into public.order_status_history (business_id, order_id, from_status, to_status, reason, changed_by)
  values (v_business_id, v_order_id, null, v_order_status, 'Order created', v_uid);

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  ) values (
    v_business_id, v_uid, 'orders', 'order_created', 'order', v_order_id::text, 'info',
    jsonb_build_object('order_number', v_order_number, 'total_amount', v_grand_total, 'paid_amount', v_paid, 'channel', v_channel)
  );

  return jsonb_build_object(
    'duplicate', false,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_grand_total,
    'paid_amount', v_paid,
    'payment_status', v_pay_status
  );
end;
$$;

-- Record an order payment atomically & idempotently (never overpays, never double-records)
create or replace function public.rpc_record_order_payment(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_order_id uuid := (p_payload ->> 'order_id')::uuid;
  v_amount numeric(14,2) := round((p_payload ->> 'amount')::numeric, 2);
  v_method text := coalesce(nullif(p_payload ->> 'payment_method', ''), 'upi');
  v_type text := coalesce(nullif(p_payload ->> 'payment_type', ''), 'balance');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_pay record;
  v_order record;
  v_pay_number text;
  v_pay_id uuid;
  v_new_paid numeric(14,2);
  v_new_status text;
  v_shift_id uuid := nullif(coalesce(p_payload ->> 'pos_shift_id', ''), '')::uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (private.has_permission('orders.edit') or private.has_permission('orders.create') or private.has_permission('pos.sell')) then
    raise exception 'Insufficient permission to record payments.';
  end if;
  if v_amount <= 0 then
    raise exception 'Payment amount must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id, payment_number, amount into v_existing_pay
    from public.payments
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_pay.id is not null then
      return jsonb_build_object(
        'duplicate', true,
        'payment_id', v_existing_pay.id,
        'payment_number', v_existing_pay.payment_number,
        'amount', v_existing_pay.amount
      );
    end if;
  end if;

  select * into v_order
  from public.orders
  where id = v_order_id and business_id = v_business_id
  for update;

  if v_order.id is null then
    raise exception 'Order not found.';
  end if;
  if v_amount > (v_order.total_amount - v_order.paid_amount) then
    raise exception 'Payment exceeds remaining balance due.';
  end if;

  v_pay_number := private.next_doc_number(v_business_id, 'payment', 'PAY');
  insert into public.payments (
    business_id, location_id, pos_shift_id, customer_id,
    payment_number, payment_method, payment_type, amount,
    reference_number, notes, received_by, idempotency_key
  ) values (
    v_business_id, v_order.location_id, coalesce(v_shift_id, v_order.pos_shift_id), v_order.customer_id,
    v_pay_number, v_method, v_type, v_amount,
    coalesce(p_payload ->> 'reference_number', ''),
    coalesce(p_payload ->> 'notes', ''),
    v_uid, v_idempotency_key
  ) returning id into v_pay_id;

  insert into public.payment_allocations (business_id, payment_id, order_id, allocated_amount)
  values (v_business_id, v_pay_id, v_order.id, v_amount);

  v_new_paid := round(v_order.paid_amount + v_amount, 2);
  v_new_status := case when v_new_paid >= v_order.total_amount then 'paid' else 'partial' end;

  update public.orders
  set paid_amount = v_new_paid, payment_status = v_new_status
  where id = v_order.id;

  if v_method = 'cash' and coalesce(v_shift_id, v_order.pos_shift_id) is not null then
    update public.pos_shifts
    set expected_cash = expected_cash + v_amount
    where id = coalesce(v_shift_id, v_order.pos_shift_id) and status = 'open';
  end if;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  ) values (
    v_business_id, v_uid, 'payments', 'payment_recorded', 'order', v_order.id::text, 'info',
    jsonb_build_object('payment_number', v_pay_number, 'method', v_method, 'amount', v_amount, 'paid_amount', v_new_paid)
  );

  return jsonb_build_object(
    'duplicate', false,
    'payment_id', v_pay_id,
    'payment_number', v_pay_number,
    'paid_amount', v_new_paid,
    'payment_status', v_new_status
  );
end;
$$;

-- Generate an invoice / receipt for an order atomically
create or replace function public.rpc_generate_order_invoice(
  p_order_id uuid,
  p_invoice_type text default 'tax_invoice'
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_order record;
  v_existing record;
  v_prefix text;
  v_inv_number text;
  v_inv_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (private.has_permission('orders.edit') or private.has_permission('orders.create') or private.has_permission('pos.sell')) then
    raise exception 'Insufficient permission to generate invoices.';
  end if;

  select * into v_order from public.orders
  where id = p_order_id and business_id = v_business_id;
  if v_order.id is null then
    raise exception 'Order not found.';
  end if;

  select id, invoice_number into v_existing from public.invoices
  where order_id = v_order.id and business_id = v_business_id and status = 'issued'
  limit 1;
  if v_existing.id is not null then
    return jsonb_build_object('invoice_id', v_existing.id, 'invoice_number', v_existing.invoice_number, 'already_exists', true);
  end if;

  select invoice_prefix into v_prefix from public.business_settings where business_id = v_business_id;
  v_inv_number := private.next_doc_number(v_business_id, 'invoice', coalesce(v_prefix, 'GAN'));

  insert into public.invoices (
    business_id, location_id, order_id, customer_id,
    invoice_number, invoice_type, status, place_of_supply_state_code,
    taxable_amount, cgst_amount, sgst_amount, igst_amount, total_tax, total_amount,
    customer_snapshot, created_by
  ) values (
    v_business_id, v_order.location_id, v_order.id, v_order.customer_id,
    v_inv_number, p_invoice_type, 'issued', v_order.place_of_supply_state_code,
    v_order.taxable_amount, v_order.cgst_amount, v_order.sgst_amount, v_order.igst_amount, v_order.tax_amount, v_order.total_amount,
    jsonb_build_object('name', v_order.customer_name_snapshot, 'phone', v_order.customer_phone_snapshot),
    v_uid
  ) returning id into v_inv_id;

  insert into public.invoice_items (
    business_id, invoice_id, order_item_id, description, hsn_sac_code,
    quantity, unit_price, gst_rate_percent,
    taxable_amount, cgst_amount, sgst_amount, igst_amount, line_total
  )
  select
    v_business_id, v_inv_id, id, product_name_snapshot, hsn_sac_snapshot,
    quantity, unit_price, gst_rate_percent,
    taxable_amount, cgst_amount, sgst_amount, igst_amount, line_total
  from public.order_items
  where order_id = v_order.id and business_id = v_business_id;

  return jsonb_build_object('invoice_id', v_inv_id, 'invoice_number', v_inv_number, 'already_exists', false);
end;
$$;

-- Complete a POS sale with split payments, receipt generation & shift cash update (idempotent!)
create or replace function public.rpc_complete_pos_sale(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing record;
  v_payments jsonb := p_payload -> 'payments';
  v_leg jsonb;
  v_order_res jsonb;
  v_order_id uuid;
  v_order_total numeric(14,2);
  v_pay_sum numeric(14,2) := 0;
  v_inv_res jsonb;
  v_shift_id uuid := nullif(coalesce(p_payload ->> 'pos_shift_id', ''), '')::uuid;
  v_idx int := 0;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not private.has_permission('pos.sell') then
    raise exception 'Insufficient permission to complete POS sales.';
  end if;
  if v_idempotency_key is null then
    raise exception 'idempotency_key is required for POS sales.';
  end if;
  if v_payments is null or jsonb_typeof(v_payments) <> 'array' or jsonb_array_length(v_payments) = 0 then
    raise exception 'At least one payment leg is required.';
  end if;

  select o.id, o.order_number, o.total_amount, i.invoice_number
  into v_existing
  from public.orders o
  left join public.invoices i on i.order_id = o.id and i.business_id = o.business_id
  where o.business_id = v_business_id and o.idempotency_key = v_idempotency_key
  limit 1;

  if v_existing.id is not null then
    return jsonb_build_object(
      'duplicate', true,
      'order_id', v_existing.id,
      'order_number', v_existing.order_number,
      'invoice_number', v_existing.invoice_number,
      'total_amount', v_existing.total_amount
    );
  end if;

  -- Sum payment legs strictly
  for v_leg in select * from jsonb_array_elements(v_payments) loop
    v_pay_sum := v_pay_sum + round((v_leg ->> 'amount')::numeric, 2);
  end loop;

  -- Create order without advance (payment legs recorded individually below)
  v_order_res := public.rpc_create_order(
    (p_payload - 'payments' - 'advance_amount')
      || jsonb_build_object('channel', 'pos', 'order_status', 'completed', 'fulfillment_type', 'counter', 'advance_amount', 0)
  );
  v_order_id := (v_order_res ->> 'order_id')::uuid;
  v_order_total := (v_order_res ->> 'total_amount')::numeric;

  if v_pay_sum <> v_order_total then
    raise exception 'Split payment total (%) must equal bill total (%).', v_pay_sum, v_order_total;
  end if;

  for v_leg in select * from jsonb_array_elements(v_payments) loop
    v_idx := v_idx + 1;
    perform public.rpc_record_order_payment(
      jsonb_build_object(
        'order_id', v_order_id,
        'pos_shift_id', v_shift_id,
        'payment_method', v_leg ->> 'payment_method',
        'payment_type', 'pos_sale',
        'amount', (v_leg ->> 'amount')::numeric,
        'reference_number', coalesce(v_leg ->> 'reference_number', ''),
        'idempotency_key', v_idempotency_key || ':leg:' || v_idx::text
      )
    );
  end loop;

  v_inv_res := public.rpc_generate_order_invoice(v_order_id, 'pos_receipt');

  return jsonb_build_object(
    'duplicate', false,
    'order_id', v_order_id,
    'order_number', v_order_res ->> 'order_number',
    'invoice_id', v_inv_res ->> 'invoice_id',
    'invoice_number', v_inv_res ->> 'invoice_number',
    'total_amount', v_order_total
  );
end;
$$;

-- Update order status with immutable timeline & permission check
create or replace function public.rpc_update_order_status(
  p_order_id uuid,
  p_to_status text,
  p_reason text default ''
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_order record;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if p_to_status = 'cancelled' and not private.has_permission('orders.cancel') then
    raise exception 'Insufficient permission to cancel orders.';
  end if;
  if not (private.has_permission('orders.edit') or private.has_permission('orders.cancel')) then
    raise exception 'Insufficient permission to update order status.';
  end if;

  select * into v_order from public.orders
  where id = p_order_id and business_id = v_business_id
  for update;
  if v_order.id is null then
    raise exception 'Order not found.';
  end if;

  if v_order.order_status = p_to_status then
    return jsonb_build_object('order_id', v_order.id, 'order_status', p_to_status, 'changed', false);
  end if;

  update public.orders set order_status = p_to_status where id = v_order.id;

  insert into public.order_status_history (business_id, order_id, from_status, to_status, reason, changed_by)
  values (v_business_id, v_order.id, v_order.order_status, p_to_status, coalesce(p_reason, ''), v_uid);

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, before_data, after_data
  ) values (
    v_business_id, v_uid, 'orders', 'order_status_changed', 'order', v_order.id::text,
    case when p_to_status = 'cancelled' then 'warning' else 'info' end,
    jsonb_build_object('order_status', v_order.order_status),
    jsonb_build_object('order_status', p_to_status, 'reason', coalesce(p_reason, ''))
  );

  return jsonb_build_object('order_id', v_order.id, 'order_status', p_to_status, 'changed', true);
end;
$$;

-- Process refund atomically & idempotently
create or replace function public.rpc_process_order_refund(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_order_id uuid := (p_payload ->> 'order_id')::uuid;
  v_amount numeric(14,2) := round((p_payload ->> 'amount')::numeric, 2);
  v_method text := coalesce(nullif(p_payload ->> 'refund_method', ''), 'upi');
  v_reason text := coalesce(trim(p_payload ->> 'reason'), '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_shift_id uuid := nullif(coalesce(p_payload ->> 'pos_shift_id', ''), '')::uuid;
  v_existing record;
  v_order record;
  v_ref_number text;
  v_ref_id uuid;
  v_new_refunded numeric(14,2);
  v_new_pay_status text;
  v_new_ord_status text;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (private.has_permission('orders.refund') or private.has_permission('pos.refund')) then
    raise exception 'Insufficient permission to process refunds.';
  end if;
  if v_amount <= 0 then
    raise exception 'Refund amount must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id, refund_number, amount into v_existing from public.refunds
    where business_id = v_business_id and idempotency_key = v_idempotency_key limit 1;
    if v_existing.id is not null then
      return jsonb_build_object('duplicate', true, 'refund_id', v_existing.id, 'refund_number', v_existing.refund_number);
    end if;
  end if;

  select * into v_order from public.orders
  where id = v_order_id and business_id = v_business_id
  for update;
  if v_order.id is null then
    raise exception 'Order not found.';
  end if;
  if v_amount > (v_order.paid_amount - v_order.refunded_amount) then
    raise exception 'Refund exceeds net paid amount.';
  end if;

  v_ref_number := private.next_doc_number(v_business_id, 'refund', 'REF');
  insert into public.refunds (
    business_id, location_id, order_id, pos_shift_id,
    refund_number, refund_method, amount, reason, processed_by, idempotency_key
  ) values (
    v_business_id, v_order.location_id, v_order.id, coalesce(v_shift_id, v_order.pos_shift_id),
    v_ref_number, v_method, v_amount, v_reason, v_uid, v_idempotency_key
  ) returning id into v_ref_id;

  v_new_refunded := round(v_order.refunded_amount + v_amount, 2);
  v_new_pay_status := case when v_new_refunded >= v_order.paid_amount then 'refunded' else 'partially_refunded' end;
  v_new_ord_status := case when v_new_refunded >= v_order.paid_amount then 'refunded' else v_order.order_status end;

  update public.orders
  set refunded_amount = v_new_refunded, payment_status = v_new_pay_status, order_status = v_new_ord_status
  where id = v_order.id;

  if v_method = 'cash' and coalesce(v_shift_id, v_order.pos_shift_id) is not null then
    update public.pos_shifts
    set expected_cash = expected_cash - v_amount
    where id = coalesce(v_shift_id, v_order.pos_shift_id) and status = 'open';
  end if;

  insert into public.order_status_history (business_id, order_id, from_status, to_status, reason, changed_by)
  values (v_business_id, v_order.id, v_order.order_status, v_new_ord_status, 'Refund ' || v_ref_number || ': ' || v_reason, v_uid);

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  ) values (
    v_business_id, v_uid, 'refunds', 'refund_processed', 'order', v_order.id::text, 'warning',
    jsonb_build_object('refund_number', v_ref_number, 'method', v_method, 'amount', v_amount, 'reason', v_reason)
  );

  return jsonb_build_object('duplicate', false, 'refund_id', v_ref_id, 'refund_number', v_ref_number, 'refunded_amount', v_new_refunded);
end;
$$;

-- Adjust customer loyalty points atomically
create or replace function public.rpc_adjust_loyalty_points(
  p_customer_id uuid,
  p_tx_type text,
  p_points numeric,
  p_reason text default '',
  p_order_id uuid default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := private.current_business_id();
  v_cust record;
  v_delta numeric(14,2);
  v_new_balance numeric(14,2);
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not private.has_permission('customers.manage') then
    raise exception 'Insufficient permission to manage loyalty points.';
  end if;
  if p_points = 0 then
    raise exception 'Points adjustment must be non-zero.';
  end if;

  select * into v_cust from public.customers
  where id = p_customer_id and business_id = v_business_id
  for update;
  if v_cust.id is null then
    raise exception 'Customer not found.';
  end if;

  v_delta := case
    when p_tx_type in ('redeem', 'expire') then -abs(round(p_points, 2))
    when p_tx_type = 'earn' then abs(round(p_points, 2))
    else round(p_points, 2)
  end;

  v_new_balance := round(v_cust.loyalty_points + v_delta, 2);
  if v_new_balance < 0 then
    raise exception 'Loyalty points balance cannot become negative.';
  end if;

  update public.customers set loyalty_points = v_new_balance where id = v_cust.id;

  insert into public.loyalty_transactions (
    business_id, customer_id, order_id, tx_type, points, balance_after, reason, created_by
  ) values (
    v_business_id, v_cust.id, p_order_id, p_tx_type, v_delta, v_new_balance, coalesce(p_reason, ''), v_uid
  );

  return jsonb_build_object('customer_id', v_cust.id, 'balance_after', v_new_balance, 'delta', v_delta);
end;
$$;

-- Restrict RPC execute grants strictly to authenticated
revoke all on function
  public.rpc_create_order(jsonb),
  public.rpc_record_order_payment(jsonb),
  public.rpc_generate_order_invoice(uuid, text),
  public.rpc_complete_pos_sale(jsonb),
  public.rpc_update_order_status(uuid, text, text),
  public.rpc_process_order_refund(jsonb),
  public.rpc_adjust_loyalty_points(uuid, text, numeric, text, uuid)
  from public, anon;

grant execute on function
  public.rpc_create_order(jsonb),
  public.rpc_record_order_payment(jsonb),
  public.rpc_generate_order_invoice(uuid, text),
  public.rpc_complete_pos_sale(jsonb),
  public.rpc_update_order_status(uuid, text, text),
  public.rpc_process_order_refund(jsonb),
  public.rpc_adjust_loyalty_points(uuid, text, numeric, text, uuid)
  to authenticated;
