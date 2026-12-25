-- Phase 6 Migration 0015: Strict RLS Policies & Atomic Operations RPCs
-- All public.rpc_* functions are SECURITY INVOKER with SET search_path = '' and scalar variables.

revoke all on
  public.events, public.event_expenses, public.event_stock_transfers,
  public.event_sales, public.event_settlements,
  public.employees, public.employee_compensation, public.employee_attendance,
  public.employee_shifts, public.employee_tasks, public.salary_records,
  public.assets, public.asset_maintenance, public.asset_depreciation_entries
  from anon;

grant select, insert, update, delete on
  public.events, public.event_expenses, public.event_stock_transfers,
  public.event_sales, public.event_settlements,
  public.employees, public.employee_compensation, public.employee_attendance,
  public.employee_shifts, public.employee_tasks, public.salary_records,
  public.assets, public.asset_maintenance, public.asset_depreciation_entries
  to authenticated;

alter table public.events enable row level security;
alter table public.event_expenses enable row level security;
alter table public.event_stock_transfers enable row level security;
alter table public.event_sales enable row level security;
alter table public.event_settlements enable row level security;
alter table public.employees enable row level security;
alter table public.employee_compensation enable row level security;
alter table public.employee_attendance enable row level security;
alter table public.employee_shifts enable row level security;
alter table public.employee_tasks enable row level security;
alter table public.salary_records enable row level security;
alter table public.assets enable row level security;
alter table public.asset_maintenance enable row level security;
alter table public.asset_depreciation_entries enable row level security;

-- ============================================================
-- A. EVENTS RLS
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array['events', 'event_expenses', 'event_stock_transfers', 'event_sales'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''events.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''events.manage'')) or (select private.has_permission(''events.settle''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''events.manage'')) or (select private.has_permission(''events.settle'')))) with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''events.manage'')) or (select private.has_permission(''events.settle''))))',
      tbl, tbl
    );
  end loop;
end $$;

-- event_settlements (append-only, requires events.settle)
drop policy if exists event_settlements_select on public.event_settlements;
create policy event_settlements_select on public.event_settlements
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('events.view')));
drop policy if exists event_settlements_insert on public.event_settlements;
create policy event_settlements_insert on public.event_settlements
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('events.settle')));

-- ============================================================
-- B. EMPLOYEES & RESTRICTED PAYROLL RLS
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array['employees', 'employee_attendance', 'employee_shifts', 'employee_tasks'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.manage''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.manage'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- Strictly gate compensation & salary_records behind employees.payroll_view
do $$
declare
  tbl text;
begin
  foreach tbl in array array['employee_compensation', 'salary_records'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.payroll_view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.payroll_view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.payroll_view''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''employees.payroll_view'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- ============================================================
-- C. ASSETS & EQUIPMENT RLS
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array['assets', 'asset_maintenance'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''assets.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''assets.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''assets.manage''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''assets.manage'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- asset_depreciation_entries (append-only)
drop policy if exists asset_dep_select on public.asset_depreciation_entries;
create policy asset_dep_select on public.asset_depreciation_entries
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('assets.view')) or (select private.has_permission('finance.view')))
  );
drop policy if exists asset_dep_insert on public.asset_depreciation_entries;
create policy asset_dep_insert on public.asset_depreciation_entries
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('assets.manage')) or (select private.has_permission('finance.post_journal')))
  );

-- ============================================================
-- D. ATOMIC SECURITY INVOKER RPCs (3)
-- ============================================================

-- 1. rpc_transfer_event_stock: Moves stock to stall via transfer_out (NO sale/revenue created)
create or replace function public.rpc_transfer_event_stock(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_event_id uuid := (p_payload ->> 'event_id')::uuid;
  v_item_id uuid := (p_payload ->> 'inventory_item_id')::uuid;
  v_qty numeric(14,4) := round(coalesce((p_payload ->> 'quantity')::numeric, 0), 4);
  v_selling_price numeric(14,2) := round(coalesce((p_payload ->> 'selling_price')::numeric, 0), 2);
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_id uuid;
  v_evt_status text;
  v_evt_code text;
  v_evt_loc uuid;
  v_unit_id uuid;
  v_mov_res jsonb;
  v_mov_id uuid;
  v_unit_cost numeric(14,4);
  v_transfer_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not ((select private.has_permission('events.manage')) or (select private.has_permission('inventory.issue'))) then
    raise exception 'Insufficient permission to transfer event stock.';
  end if;
  if v_qty <= 0 then
    raise exception 'Transfer quantity must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id into v_existing_id from public.event_stock_transfers
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'transfer_id', v_existing_id);
    end if;
  end if;

  select status, event_code, location_id
  into v_evt_status, v_evt_code, v_evt_loc
  from public.events
  where id = v_event_id and business_id = v_business_id;

  if v_evt_code is null then
    raise exception 'Event not found.';
  end if;
  if v_evt_status in ('settled', 'cancelled') then
    raise exception 'Cannot transfer stock to a % event.', v_evt_status;
  end if;

  select base_unit_id into v_unit_id
  from public.inventory_items
  where id = v_item_id and business_id = v_business_id;

  if v_unit_id is null then
    raise exception 'Inventory item not found.';
  end if;

  v_mov_res := public.rpc_post_stock_movement(jsonb_build_object(
    'location_id', v_evt_loc,
    'inventory_item_id', v_item_id,
    'movement_type', 'transfer_out',
    'quantity', v_qty,
    'unit_id', v_unit_id,
    'reference_type', 'event',
    'reference_id', v_event_id,
    'reference_number', v_evt_code,
    'reason', 'Stock transferred to stall event ' || v_evt_code,
    'idempotency_key', case when v_idempotency_key is not null then 'evtout_' || v_idempotency_key else null end
  ));

  v_mov_id := (v_mov_res ->> 'movement_id')::uuid;
  v_unit_cost := coalesce((v_mov_res ->> 'unit_cost')::numeric, 0);

  insert into public.event_stock_transfers (
    business_id, event_id, inventory_item_id, unit_id,
    transferred_qty, unit_cost_snapshot, selling_price_snapshot,
    transfer_movement_id, idempotency_key, transferred_by
  )
  values (
    v_business_id, v_event_id, v_item_id, v_unit_id,
    v_qty, v_unit_cost, v_selling_price,
    v_mov_id, v_idempotency_key, v_uid
  )
  returning id into v_transfer_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'events', 'transfer_stock', 'event_stock_transfer', v_transfer_id, 'info',
    jsonb_build_object('event_code', v_evt_code, 'item_id', v_item_id, 'qty', v_qty, 'unit_cost', v_unit_cost)
  );

  return jsonb_build_object(
    'duplicate', false,
    'transfer_id', v_transfer_id,
    'movement_id', v_mov_id,
    'unit_cost_snapshot', v_unit_cost
  );
end;
$$;

revoke all on function public.rpc_transfer_event_stock(jsonb) from public, anon;
grant execute on function public.rpc_transfer_event_stock(jsonb) to authenticated;

-- 2. rpc_settle_event: Reconciles stock (returns unsold via transfer_in), calculates profitability & locks settlement
create or replace function public.rpc_settle_event(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_event_id uuid := (p_payload ->> 'event_id')::uuid;
  v_actual_cash numeric(14,2) := round(coalesce((p_payload ->> 'actual_cash_counted')::numeric, 0), 2);
  v_actual_upi numeric(14,2) := round(coalesce((p_payload ->> 'actual_upi_received')::numeric, 0), 2);
  v_notes text := coalesce(trim(p_payload ->> 'notes'), '');
  v_reconciliations jsonb := coalesce(p_payload -> 'transfers', '[]'::jsonb);
  v_evt_status text;
  v_evt_code text;
  v_evt_loc uuid;
  v_rec jsonb;
  v_tr_id uuid;
  v_tr_item_id uuid;
  v_tr_unit_id uuid;
  v_tr_qty numeric(14,4);
  v_tr_cost numeric(14,4);
  v_sold numeric(14,4);
  v_returned numeric(14,4);
  v_wasted numeric(14,4);
  v_ret_res jsonb;
  v_ret_mov_id uuid;
  v_tot_tr numeric(14,4) := 0;
  v_tot_sold numeric(14,4) := 0;
  v_tot_ret numeric(14,4) := 0;
  v_tot_waste numeric(14,4) := 0;
  v_waste_pct numeric(6,2) := 0;
  v_tot_cogs numeric(14,2) := 0;
  v_waste_loss numeric(14,2) := 0;
  v_cash_sales numeric(14,2) := 0;
  v_upi_sales numeric(14,2) := 0;
  v_other_sales numeric(14,2) := 0;
  v_tot_rev numeric(14,2) := 0;
  v_tot_exp numeric(14,2) := 0;
  v_gross_profit numeric(14,2) := 0;
  v_net_profit numeric(14,2) := 0;
  v_variance numeric(14,2) := 0;
  v_settlement_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (select private.has_permission('events.settle')) then
    raise exception 'Insufficient permission to settle events.';
  end if;

  select status, event_code, location_id
  into v_evt_status, v_evt_code, v_evt_loc
  from public.events
  where id = v_event_id and business_id = v_business_id
  for update;

  if v_evt_code is null then
    raise exception 'Event not found.';
  end if;
  if v_evt_status = 'settled' then
    raise exception 'Event % is already settled.', v_evt_code;
  end if;
  if v_evt_status = 'cancelled' then
    raise exception 'Cannot settle a cancelled event.';
  end if;

  -- Apply per-transfer reconciliation counts
  if jsonb_typeof(v_reconciliations) = 'array' and jsonb_array_length(v_reconciliations) > 0 then
    for v_rec in select * from jsonb_array_elements(v_reconciliations) loop
      v_tr_id := (v_rec ->> 'transfer_id')::uuid;
      v_sold := round(coalesce((v_rec ->> 'sold_qty')::numeric, 0), 4);
      v_returned := round(coalesce((v_rec ->> 'returned_qty')::numeric, 0), 4);
      v_wasted := round(coalesce((v_rec ->> 'wasted_qty')::numeric, 0), 4);

      select transferred_qty into v_tr_qty
      from public.event_stock_transfers
      where id = v_tr_id and event_id = v_event_id and business_id = v_business_id
      for update;

      if v_tr_qty is null then
        raise exception 'Transfer line not found for this event.';
      end if;
      if v_sold < 0 or v_returned < 0 or v_wasted < 0 then
        raise exception 'Reconciliation quantities cannot be negative.';
      end if;
      if (v_sold + v_returned + v_wasted) > v_tr_qty then
        raise exception 'Sold + Returned + Wasted exceeds transferred quantity (%).', v_tr_qty;
      end if;

      update public.event_stock_transfers
      set sold_qty = v_sold,
          returned_qty = v_returned,
          wasted_qty = v_wasted,
          updated_at = now()
      where id = v_tr_id;
    end loop;
  end if;

  -- Return unsold stock to main inventory & aggregate COGS/wastage
  for v_tr_id, v_tr_item_id, v_tr_unit_id, v_tr_qty, v_sold, v_returned, v_wasted, v_tr_cost in
    select id, inventory_item_id, unit_id, transferred_qty, sold_qty, returned_qty, wasted_qty, unit_cost_snapshot
    from public.event_stock_transfers
    where event_id = v_event_id and business_id = v_business_id
  loop
    v_tot_tr := round(v_tot_tr + v_tr_qty, 4);
    v_tot_sold := round(v_tot_sold + v_sold, 4);
    v_tot_ret := round(v_tot_ret + v_returned, 4);
    v_tot_waste := round(v_tot_waste + v_wasted, 4);
    v_tot_cogs := round(v_tot_cogs + round(v_sold * v_tr_cost, 2), 2);
    v_waste_loss := round(v_waste_loss + round(v_wasted * v_tr_cost, 2), 2);

    if v_returned > 0 then
      v_ret_res := public.rpc_post_stock_movement(jsonb_build_object(
        'location_id', v_evt_loc,
        'inventory_item_id', v_tr_item_id,
        'movement_type', 'transfer_in',
        'quantity', v_returned,
        'unit_id', v_tr_unit_id,
        'unit_cost', v_tr_cost,
        'reference_type', 'event',
        'reference_id', v_event_id,
        'reference_number', v_evt_code,
        'reason', 'Unsold stock returned from event ' || v_evt_code,
        'idempotency_key', 'evtin_' || v_event_id::text || '_' || v_tr_id::text
      ));
      v_ret_mov_id := (v_ret_res ->> 'movement_id')::uuid;
      update public.event_stock_transfers set return_movement_id = v_ret_mov_id where id = v_tr_id;
    end if;
  end loop;

  if v_tot_tr > 0 then
    v_waste_pct := round((v_tot_waste / v_tot_tr) * 100.0, 2);
  end if;

  select
    coalesce(sum(case when payment_method = 'cash' then total_amount else 0 end), 0),
    coalesce(sum(case when payment_method = 'upi' then total_amount else 0 end), 0),
    coalesce(sum(case when payment_method not in ('cash', 'upi') then total_amount else 0 end), 0),
    coalesce(sum(total_amount), 0)
  into v_cash_sales, v_upi_sales, v_other_sales, v_tot_rev
  from public.event_sales
  where event_id = v_event_id and business_id = v_business_id;

  select coalesce(sum(amount), 0) into v_tot_exp
  from public.event_expenses
  where event_id = v_event_id and business_id = v_business_id;

  v_gross_profit := round(v_tot_rev - v_tot_cogs, 2);
  v_net_profit := round(v_gross_profit - v_waste_loss - v_tot_exp, 2);
  v_variance := round((v_actual_cash + v_actual_upi) - (v_cash_sales + v_upi_sales), 2);

  insert into public.event_settlements (
    business_id, event_id, settled_at, settled_by,
    total_transferred_qty, total_sold_qty, total_returned_qty, total_wasted_qty, wastage_percent,
    cash_sales, upi_sales, other_sales, total_revenue,
    total_cogs, wastage_loss, total_expenses, gross_profit, net_profit,
    actual_cash_counted, actual_upi_received, payment_variance, notes
  )
  values (
    v_business_id, v_event_id, now(), v_uid,
    v_tot_tr, v_tot_sold, v_tot_ret, v_tot_waste, v_waste_pct,
    v_cash_sales, v_upi_sales, v_other_sales, v_tot_rev,
    v_tot_cogs, v_waste_loss, v_tot_exp, v_gross_profit, v_net_profit,
    v_actual_cash, v_actual_upi, v_variance, v_notes
  )
  returning id into v_settlement_id;

  update public.events
  set status = 'settled', updated_at = now()
  where id = v_event_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'events', 'settle_event', 'event_settlement', v_settlement_id, 'info',
    jsonb_build_object(
      'event_code', v_evt_code,
      'total_revenue', v_tot_rev,
      'total_cogs', v_tot_cogs,
      'total_expenses', v_tot_exp,
      'net_profit', v_net_profit,
      'wastage_percent', v_waste_pct
    )
  );

  return jsonb_build_object(
    'settlement_id', v_settlement_id,
    'total_revenue', v_tot_rev,
    'total_cogs', v_tot_cogs,
    'wastage_loss', v_waste_loss,
    'total_expenses', v_tot_exp,
    'gross_profit', v_gross_profit,
    'net_profit', v_net_profit,
    'wastage_percent', v_waste_pct,
    'payment_variance', v_variance
  );
end;
$$;

revoke all on function public.rpc_settle_event(jsonb) from public, anon;
grant execute on function public.rpc_settle_event(jsonb) to authenticated;

-- 3. rpc_post_asset_depreciation: SLM or WDV monthly depreciation capped at salvage value
create or replace function public.rpc_post_asset_depreciation(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_asset_id uuid := (p_payload ->> 'asset_id')::uuid;
  v_year int := (p_payload ->> 'period_year')::int;
  v_month int := (p_payload ->> 'period_month')::int;
  v_fy_start int;
  v_fy_label text;
  v_status text;
  v_method text;
  v_purchase numeric(14,2);
  v_salvage numeric(14,2);
  v_acc_dep numeric(14,2);
  v_life_months int;
  v_annual_rate numeric(5,2);
  v_opening_bv numeric(14,2);
  v_depreciable numeric(14,2);
  v_dep_amt numeric(14,2);
  v_closing_bv numeric(14,2);
  v_entry_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not ((select private.has_permission('assets.manage')) or (select private.has_permission('finance.post_journal'))) then
    raise exception 'Insufficient permission to post asset depreciation.';
  end if;
  if v_month < 1 or v_month > 12 or v_year < 2020 or v_year > 2100 then
    raise exception 'Invalid depreciation period.';
  end if;

  select status, depreciation_method, purchase_price, salvage_value,
         accumulated_depreciation, useful_life_months, annual_depreciation_rate
  into v_status, v_method, v_purchase, v_salvage, v_acc_dep, v_life_months, v_annual_rate
  from public.assets
  where id = v_asset_id and business_id = v_business_id
  for update;

  if v_status is null then
    raise exception 'Asset not found.';
  end if;
  if v_status <> 'active' then
    raise exception 'Cannot depreciate a % asset.', v_status;
  end if;
  if v_method = 'none' then
    raise exception 'Depreciation is disabled for this asset.';
  end if;
  if exists (
    select 1 from public.asset_depreciation_entries
    where business_id = v_business_id and asset_id = v_asset_id
      and period_year = v_year and period_month = v_month
  ) then
    raise exception 'Depreciation already posted for %-% on this asset.', v_year, lpad(v_month::text, 2, '0');
  end if;

  v_opening_bv := round(greatest(v_purchase - v_acc_dep, 0), 2);
  v_depreciable := round(greatest(v_opening_bv - v_salvage, 0), 2);
  if v_depreciable <= 0 then
    raise exception 'Asset has already reached its salvage value floor.';
  end if;

  if v_method = 'straight_line' then
    v_dep_amt := round(greatest(v_purchase - v_salvage, 0) / v_life_months::numeric, 2);
  else
    v_dep_amt := round((v_opening_bv * (v_annual_rate / 100.0)) / 12.0, 2);
  end if;

  v_dep_amt := least(v_dep_amt, v_depreciable);
  v_closing_bv := round(v_opening_bv - v_dep_amt, 2);

  v_fy_start := case when v_month >= 4 then v_year else v_year - 1 end;
  v_fy_label := 'FY ' || v_fy_start::text || '-' || right((v_fy_start + 1)::text, 2);

  insert into public.asset_depreciation_entries (
    business_id, asset_id, period_year, period_month, financial_year,
    method, opening_book_value, depreciation_amount, closing_book_value, posted_by
  )
  values (
    v_business_id, v_asset_id, v_year, v_month, v_fy_label,
    v_method, v_opening_bv, v_dep_amt, v_closing_bv, v_uid
  )
  returning id into v_entry_id;

  update public.assets
  set accumulated_depreciation = round(accumulated_depreciation + v_dep_amt, 2),
      updated_at = now()
  where id = v_asset_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'assets', 'post_depreciation', 'asset_depreciation_entry', v_entry_id, 'info',
    jsonb_build_object('asset_id', v_asset_id, 'period', v_year || '-' || lpad(v_month::text, 2, '0'), 'depreciation', v_dep_amt, 'closing_book_value', v_closing_bv)
  );

  return jsonb_build_object(
    'entry_id', v_entry_id,
    'depreciation_amount', v_dep_amt,
    'closing_book_value', v_closing_bv
  );
end;
$$;

revoke all on function public.rpc_post_asset_depreciation(jsonb) from public, anon;
grant execute on function public.rpc_post_asset_depreciation(jsonb) to authenticated;
