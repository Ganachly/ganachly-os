-- Phase 3 Migration 0007: Fix PL/pgSQL unassigned record bug when order line has no variant_id.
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
  v_var_id uuid;
  v_var_name text;
  v_var_sku text;
  v_var_price numeric(14,2);
  v_var_cost numeric(14,2);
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
  ) values (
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
  ) returning id into v_order_id;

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

    v_var_id := null;
    v_var_name := null;
    v_var_sku := null;
    v_var_price := null;
    v_var_cost := null;

    if nullif(coalesce(v_item ->> 'variant_id', ''), '') is not null then
      select id, name, sku, price_override, cost_override
      into v_var_id, v_var_name, v_var_sku, v_var_price, v_var_cost
      from public.product_variants
      where id = (v_item ->> 'variant_id')::uuid
        and product_id = v_prod.id
        and business_id = v_business_id;
    end if;

    v_line_price := coalesce(
      nullif(v_item ->> 'unit_price', '')::numeric,
      v_var_price,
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
    ) values (
      v_business_id, v_order_id, v_prod.id, v_var_id,
      case when v_var_id is not null then v_prod.name || ' (' || v_var_name || ')' else v_prod.name end,
      coalesce(v_var_sku, v_prod.sku),
      coalesce(v_prod.hsn_sac_code, ''),
      v_prod.unit,
      v_line_qty, v_line_price, coalesce(v_var_cost, v_prod.cost_price, 0), v_line_disc,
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
    ) values (
      v_business_id, v_location_id, v_pos_shift_id, v_customer_id,
      v_pay_number, v_advance_method, 'advance', v_advance,
      coalesce(p_payload ->> 'advance_reference', ''), v_uid,
      case when v_idempotency_key is not null then v_idempotency_key || ':adv' else null end
    ) returning id into v_pay_id;

    insert into public.payment_allocations (business_id, payment_id, order_id, allocated_amount)
    values (v_business_id, v_pay_id, v_order_id, v_advance);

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
