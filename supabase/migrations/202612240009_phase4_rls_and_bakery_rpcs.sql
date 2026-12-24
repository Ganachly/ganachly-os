-- Phase 4 Migration 0009: Strict RLS Policies & Atomic Bakery Operations RPCs
-- All public.rpc_* functions are SECURITY INVOKER with SET search_path = '' and scalar variables.

-- 1. Revoke anon & grant authenticated base privileges
revoke all on
  public.inventory_categories, public.inventory_units, public.unit_conversions,
  public.inventory_items, public.inventory_batches, public.stock_movements,
  public.stock_reservations, public.stock_counts, public.stock_count_items,
  public.recipes, public.recipe_versions, public.recipe_ingredients,
  public.recipe_cost_snapshots, public.recipe_cost_overrides,
  public.production_plans, public.production_batches, public.production_consumption,
  public.production_tasks, public.quality_checks, public.wastage_records
  from anon;

grant select, insert, update, delete on
  public.inventory_categories, public.inventory_units, public.unit_conversions,
  public.inventory_items, public.inventory_batches, public.stock_movements,
  public.stock_reservations, public.stock_counts, public.stock_count_items,
  public.recipes, public.recipe_versions, public.recipe_ingredients,
  public.recipe_cost_snapshots, public.recipe_cost_overrides,
  public.production_plans, public.production_batches, public.production_consumption,
  public.production_tasks, public.quality_checks, public.wastage_records
  to authenticated;

-- 2. Enable RLS on all 20 Phase 4 tables
alter table public.inventory_categories enable row level security;
alter table public.inventory_units enable row level security;
alter table public.unit_conversions enable row level security;
alter table public.inventory_items enable row level security;
alter table public.inventory_batches enable row level security;
alter table public.stock_movements enable row level security;
alter table public.stock_reservations enable row level security;
alter table public.stock_counts enable row level security;
alter table public.stock_count_items enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_versions enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_cost_snapshots enable row level security;
alter table public.recipe_cost_overrides enable row level security;
alter table public.production_plans enable row level security;
alter table public.production_batches enable row level security;
alter table public.production_consumption enable row level security;
alter table public.production_tasks enable row level security;
alter table public.quality_checks enable row level security;
alter table public.wastage_records enable row level security;

-- ============================================================
-- A. INVENTORY RLS
-- ============================================================

-- Reference tables readable by inventory.view, recipes.view, or production.view
do $$
declare
  tbl text;
begin
  foreach tbl in array array['inventory_categories', 'inventory_units', 'unit_conversions', 'inventory_items'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''inventory.view'')) or (select private.has_permission(''recipes.view'')) or (select private.has_permission(''production.view''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''inventory.receive'')) or (select private.has_permission(''inventory.adjust''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''inventory.receive'')) or (select private.has_permission(''inventory.issue'')) or (select private.has_permission(''inventory.adjust'')) or (select private.has_permission(''production.execute'')))) with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''inventory.receive'')) or (select private.has_permission(''inventory.issue'')) or (select private.has_permission(''inventory.adjust'')) or (select private.has_permission(''production.execute''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_delete on public.%I', tbl, tbl);
    execute format(
      'create policy %I_delete on public.%I for delete to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''inventory.adjust'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- inventory_batches
drop policy if exists inventory_batches_select on public.inventory_batches;
create policy inventory_batches_select on public.inventory_batches
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('inventory.view')) or (select private.has_permission('production.view')))
  );
drop policy if exists inventory_batches_insert on public.inventory_batches;
create policy inventory_batches_insert on public.inventory_batches
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('inventory.receive'))
      or (select private.has_permission('inventory.adjust'))
      or (select private.has_permission('production.execute'))
    )
  );
drop policy if exists inventory_batches_update on public.inventory_batches;
create policy inventory_batches_update on public.inventory_batches
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('inventory.receive'))
      or (select private.has_permission('inventory.issue'))
      or (select private.has_permission('inventory.adjust'))
      or (select private.has_permission('production.execute'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('inventory.receive'))
      or (select private.has_permission('inventory.issue'))
      or (select private.has_permission('inventory.adjust'))
      or (select private.has_permission('production.execute'))
    )
  );

-- stock_movements (append-only: SELECT + INSERT only)
drop policy if exists stock_movements_select on public.stock_movements;
create policy stock_movements_select on public.stock_movements
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('inventory.view')) or (select private.has_permission('production.view')))
  );
drop policy if exists stock_movements_insert on public.stock_movements;
create policy stock_movements_insert on public.stock_movements
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('inventory.receive'))
      or (select private.has_permission('inventory.issue'))
      or (select private.has_permission('inventory.adjust'))
      or (select private.has_permission('production.execute'))
      or (select private.has_permission('production.qc'))
    )
  );

-- stock_reservations
drop policy if exists stock_reservations_select on public.stock_reservations;
create policy stock_reservations_select on public.stock_reservations
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('inventory.view')) or (select private.has_permission('production.view')))
  );
drop policy if exists stock_reservations_insert on public.stock_reservations;
create policy stock_reservations_insert on public.stock_reservations
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('inventory.issue')) or (select private.has_permission('production.plan')))
  );
drop policy if exists stock_reservations_update on public.stock_reservations;
create policy stock_reservations_update on public.stock_reservations
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('inventory.issue'))
      or (select private.has_permission('production.plan'))
      or (select private.has_permission('production.execute'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('inventory.issue'))
      or (select private.has_permission('production.plan'))
      or (select private.has_permission('production.execute'))
    )
  );

-- stock_counts & stock_count_items
do $$
declare
  tbl text;
begin
  foreach tbl in array array['stock_counts', 'stock_count_items'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''inventory.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''inventory.adjust'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''inventory.adjust''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''inventory.adjust'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- ============================================================
-- B. RECIPES & COSTING RLS
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array['recipes', 'recipe_versions', 'recipe_ingredients'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''recipes.view'')) or (select private.has_permission(''production.view''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''recipes.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''recipes.manage''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''recipes.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_delete on public.%I', tbl, tbl);
    execute format(
      'create policy %I_delete on public.%I for delete to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''recipes.manage'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- recipe_cost_snapshots (append-only)
drop policy if exists recipe_cost_snapshots_select on public.recipe_cost_snapshots;
create policy recipe_cost_snapshots_select on public.recipe_cost_snapshots
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('recipes.view')) or (select private.has_permission('production.view')))
  );
drop policy if exists recipe_cost_snapshots_insert on public.recipe_cost_snapshots;
create policy recipe_cost_snapshots_insert on public.recipe_cost_snapshots
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('recipes.manage'))
      or (select private.has_permission('production.plan'))
      or (select private.has_permission('production.execute'))
    )
  );

-- recipe_cost_overrides (append-only, requires recipes.cost_override)
drop policy if exists recipe_cost_overrides_select on public.recipe_cost_overrides;
create policy recipe_cost_overrides_select on public.recipe_cost_overrides
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('recipes.view')));
drop policy if exists recipe_cost_overrides_insert on public.recipe_cost_overrides;
create policy recipe_cost_overrides_insert on public.recipe_cost_overrides
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('recipes.cost_override')));

-- ============================================================
-- C. PRODUCTION & WASTAGE RLS
-- ============================================================

-- production_plans
drop policy if exists production_plans_select on public.production_plans;
create policy production_plans_select on public.production_plans
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('production.view')));
drop policy if exists production_plans_insert on public.production_plans;
create policy production_plans_insert on public.production_plans
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('production.plan')));
drop policy if exists production_plans_update on public.production_plans;
create policy production_plans_update on public.production_plans
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('production.plan')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('production.plan')));

-- production_batches / consumption / tasks
do $$
declare
  tbl text;
begin
  foreach tbl in array array['production_batches', 'production_consumption', 'production_tasks'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''production.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''production.plan'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''production.plan'')) or (select private.has_permission(''production.execute'')) or (select private.has_permission(''production.qc'')))) with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''production.plan'')) or (select private.has_permission(''production.execute'')) or (select private.has_permission(''production.qc''))))',
      tbl, tbl
    );
  end loop;
end $$;

-- quality_checks
drop policy if exists quality_checks_select on public.quality_checks;
create policy quality_checks_select on public.quality_checks
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('production.view')));
drop policy if exists quality_checks_insert on public.quality_checks;
create policy quality_checks_insert on public.quality_checks
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('production.qc')) or (select private.has_permission('production.plan')))
  );
drop policy if exists quality_checks_update on public.quality_checks;
create policy quality_checks_update on public.quality_checks
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('production.qc')) or (select private.has_permission('production.plan')))
  )
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('production.qc')) or (select private.has_permission('production.plan')))
  );

-- wastage_records
drop policy if exists wastage_records_select on public.wastage_records;
create policy wastage_records_select on public.wastage_records
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('production.view')) or (select private.has_permission('inventory.view')))
  );
drop policy if exists wastage_records_insert on public.wastage_records;
create policy wastage_records_insert on public.wastage_records
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('production.qc'))
      or (select private.has_permission('production.execute'))
      or (select private.has_permission('inventory.adjust'))
    )
  );

-- ============================================================
-- D. ATOMIC SECURITY INVOKER RPCs
-- ============================================================

-- 1. rpc_post_stock_movement: Idempotent, row-locked, FEFO-enforced stock ledger posting
create or replace function public.rpc_post_stock_movement(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_item_id uuid := (p_payload ->> 'inventory_item_id')::uuid;
  v_movement_type text := coalesce(nullif(p_payload ->> 'movement_type', ''), 'receipt');
  v_quantity numeric(14,4) := round(coalesce((p_payload ->> 'quantity')::numeric, 0), 4);
  v_unit_id uuid;
  v_unit_cost numeric(14,4);
  v_reason text := coalesce(trim(p_payload ->> 'reason'), '');
  v_batch_id uuid := nullif(coalesce(p_payload ->> 'batch_id', ''), '')::uuid;
  v_batch_number text := nullif(trim(coalesce(p_payload ->> 'batch_number', '')), '');
  v_mfg_date date := nullif(coalesce(p_payload ->> 'manufacturing_date', ''), '')::date;
  v_expiry_date date := nullif(coalesce(p_payload ->> 'expiry_date', ''), '')::date;
  v_reference_type text := nullif(coalesce(p_payload ->> 'reference_type', ''), '');
  v_reference_id uuid := nullif(coalesce(p_payload ->> 'reference_id', ''), '')::uuid;
  v_reference_number text := nullif(coalesce(p_payload ->> 'reference_number', ''), '');
  v_source_loc_id uuid := nullif(coalesce(p_payload ->> 'source_location_id', ''), '')::uuid;
  v_dest_loc_id uuid := nullif(coalesce(p_payload ->> 'destination_location_id', ''), '')::uuid;
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_direction text;
  v_allow_negative boolean := false;
  v_is_neg_override boolean := false;
  v_conv_factor numeric(18,6) := 1;
  v_base_qty numeric(14,4);
  v_item_base_unit_id uuid;
  v_item_curr_qty numeric(14,4);
  v_item_avg_cost numeric(14,4);
  v_item_last_cost numeric(14,4);
  v_item_name text;
  v_new_qty numeric(14,4);
  v_new_avg_cost numeric(14,4);
  v_existing_mov_id uuid;
  v_existing_balance numeric(14,4);
  v_existing_cost numeric(14,2);
  v_movement_id uuid;
  v_first_movement_id uuid;
  v_total_cost numeric(14,2) := 0;
  v_remaining_to_deduct numeric(14,4);
  v_deduct_qty numeric(14,4);
  v_running_balance numeric(14,4);
  v_batch_row_id uuid;
  v_batch_rem_qty numeric(14,4);
  v_batch_cost numeric(14,4);
  v_alloc_total_cost numeric(14,2) := 0;
  v_allocations jsonb := '[]'::jsonb;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;

  -- Permission check by movement type
  if v_movement_type in ('opening', 'receipt', 'return_in', 'transfer_in') then
    if not ((select private.has_permission('inventory.receive')) or (select private.has_permission('inventory.adjust'))) then
      raise exception 'Insufficient permission to receive stock.';
    end if;
  elsif v_movement_type in ('adjustment_in', 'adjustment_out') then
    if not (select private.has_permission('inventory.adjust')) then
      raise exception 'Insufficient permission to adjust stock.';
    end if;
  elsif v_movement_type in ('production_consume', 'production_output') then
    if not ((select private.has_permission('production.execute')) or (select private.has_permission('production.plan')) or (select private.has_permission('inventory.issue'))) then
      raise exception 'Insufficient permission for production stock movement.';
    end if;
  elsif v_movement_type in ('wastage', 'expiry_write_off') then
    if not ((select private.has_permission('production.qc')) or (select private.has_permission('production.execute')) or (select private.has_permission('inventory.adjust'))) then
      raise exception 'Insufficient permission to record wastage.';
    end if;
  else
    if not ((select private.has_permission('inventory.issue')) or (select private.has_permission('inventory.adjust'))) then
      raise exception 'Insufficient permission to issue stock.';
    end if;
  end if;

  if v_item_id is null then
    raise exception 'Inventory item is required.';
  end if;
  if v_quantity <= 0 then
    raise exception 'Movement quantity must be greater than zero.';
  end if;

  v_direction := case
    when v_movement_type in ('opening', 'receipt', 'transfer_in', 'adjustment_in', 'production_output', 'return_in') then 'in'
    when v_movement_type in ('issue', 'transfer_out', 'adjustment_out', 'production_consume', 'wastage', 'expiry_write_off', 'return_out') then 'out'
    else null
  end;
  if v_direction is null then
    raise exception 'Invalid movement type: %', v_movement_type;
  end if;

  -- Idempotency check
  if v_idempotency_key is not null then
    select id, balance_after, total_cost
    into v_existing_mov_id, v_existing_balance, v_existing_cost
    from public.stock_movements
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_mov_id is not null then
      return jsonb_build_object(
        'duplicate', true,
        'movement_id', v_existing_mov_id,
        'balance_after', v_existing_balance,
        'total_cost', v_existing_cost
      );
    end if;
  end if;

  -- Default location
  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;
  if v_location_id is null then
    raise exception 'Active location not found.';
  end if;

  -- Lock inventory item row
  select name, base_unit_id, current_qty, avg_unit_cost, last_purchase_cost
  into v_item_name, v_item_base_unit_id, v_item_curr_qty, v_item_avg_cost, v_item_last_cost
  from public.inventory_items
  where id = v_item_id and business_id = v_business_id
  for update;

  if v_item_name is null then
    raise exception 'Inventory item not found.';
  end if;

  v_unit_id := coalesce(nullif(coalesce(p_payload ->> 'unit_id', ''), '')::uuid, v_item_base_unit_id);

  -- Convert quantity to item's base unit if needed
  if v_unit_id <> v_item_base_unit_id then
    select factor into v_conv_factor
    from public.unit_conversions
    where business_id = v_business_id
      and from_unit_id = v_unit_id
      and to_unit_id = v_item_base_unit_id
      and (inventory_item_id = v_item_id or inventory_item_id is null)
    order by case when inventory_item_id is not null then 0 else 1 end
    limit 1;

    if v_conv_factor is null then
      select (1.0 / factor) into v_conv_factor
      from public.unit_conversions
      where business_id = v_business_id
        and from_unit_id = v_item_base_unit_id
        and to_unit_id = v_unit_id
        and (inventory_item_id = v_item_id or inventory_item_id is null)
      order by case when inventory_item_id is not null then 0 else 1 end
      limit 1;
    end if;

    if v_conv_factor is null then
      raise exception 'No unit conversion configured from unit % to base unit % for %.', v_unit_id, v_item_base_unit_id, v_item_name;
    end if;
  end if;

  v_base_qty := round(v_quantity * v_conv_factor, 4);
  if v_base_qty <= 0 then
    raise exception 'Converted base quantity must be greater than zero.';
  end if;

  if v_direction = 'in' then
    v_unit_cost := round(coalesce(nullif(p_payload ->> 'unit_cost', '')::numeric, v_item_avg_cost, 0), 4);
    if v_unit_cost < 0 then
      raise exception 'Unit cost cannot be negative.';
    end if;

    -- Upsert batch if batch_number provided or create auto batch for receipts
    if v_batch_id is null then
      if v_batch_number is null then
        v_batch_number := private.next_doc_number(v_business_id, 'batch', 'BAT');
      end if;

      insert into public.inventory_batches (
        business_id, location_id, inventory_item_id, batch_number,
        manufacturing_date, expiry_date, initial_qty, remaining_qty,
        unit_cost, status, source_ref_type, source_ref_id, notes
      )
      values (
        v_business_id, v_location_id, v_item_id, v_batch_number,
        v_mfg_date, v_expiry_date, v_base_qty, v_base_qty,
        v_unit_cost, 'active', v_reference_type, v_reference_id, v_reason
      )
      on conflict (business_id, location_id, inventory_item_id, batch_number)
      do update set
        initial_qty = public.inventory_batches.initial_qty + excluded.initial_qty,
        remaining_qty = public.inventory_batches.remaining_qty + excluded.remaining_qty,
        unit_cost = excluded.unit_cost,
        expiry_date = coalesce(excluded.expiry_date, public.inventory_batches.expiry_date),
        manufacturing_date = coalesce(excluded.manufacturing_date, public.inventory_batches.manufacturing_date),
        status = 'active',
        updated_at = now()
      returning id into v_batch_id;
    else
      update public.inventory_batches
      set initial_qty = initial_qty + v_base_qty,
          remaining_qty = remaining_qty + v_base_qty,
          unit_cost = v_unit_cost,
          status = 'active',
          updated_at = now()
      where id = v_batch_id and business_id = v_business_id;
      if not found then
        raise exception 'Target inventory batch not found.';
      end if;
    end if;

    v_new_qty := round(v_item_curr_qty + v_base_qty, 4);
    if v_item_curr_qty <= 0 or v_new_qty <= 0 then
      v_new_avg_cost := v_unit_cost;
    else
      v_new_avg_cost := round(((v_item_curr_qty * v_item_avg_cost) + (v_base_qty * v_unit_cost)) / v_new_qty, 4);
    end if;
    v_total_cost := round(v_base_qty * v_unit_cost, 2);

    update public.inventory_items
    set current_qty = v_new_qty,
        avg_unit_cost = v_new_avg_cost,
        last_purchase_cost = case when v_movement_type in ('receipt', 'opening') then v_unit_cost else last_purchase_cost end,
        updated_at = now()
    where id = v_item_id;

    insert into public.stock_movements (
      business_id, location_id, inventory_item_id, batch_id,
      movement_type, direction, quantity, unit_id, unit_cost, total_cost,
      balance_after, source_location_id, destination_location_id,
      reference_type, reference_id, reference_number, reason,
      is_negative_override, idempotency_key, created_by
    )
    values (
      v_business_id, v_location_id, v_item_id, v_batch_id,
      v_movement_type, 'in', v_base_qty, v_item_base_unit_id, v_unit_cost, v_total_cost,
      v_new_qty, v_source_loc_id, v_dest_loc_id,
      v_reference_type, v_reference_id, v_reference_number, v_reason,
      false, v_idempotency_key, v_uid
    )
    returning id into v_movement_id;

    insert into public.audit_logs (
      business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
    )
    values (
      v_business_id, v_uid, 'inventory', 'stock_' || v_movement_type, 'stock_movement', v_movement_id, 'info',
      jsonb_build_object('item_id', v_item_id, 'batch_id', v_batch_id, 'qty', v_base_qty, 'unit_cost', v_unit_cost, 'balance_after', v_new_qty)
    );

    return jsonb_build_object(
      'duplicate', false,
      'movement_id', v_movement_id,
      'batch_id', v_batch_id,
      'balance_after', v_new_qty,
      'total_cost', v_total_cost,
      'unit_cost', v_unit_cost,
      'allocations', jsonb_build_array(jsonb_build_object('batch_id', v_batch_id, 'qty', v_base_qty, 'unit_cost', v_unit_cost))
    );
  end if;

  -- OUTBOUND movement: Check negative stock rule
  select coalesce(allow_negative_stock, false) into v_allow_negative
  from public.business_settings
  where business_id = v_business_id;

  v_new_qty := round(v_item_curr_qty - v_base_qty, 4);
  if v_new_qty < 0 then
    if not v_allow_negative then
      raise exception 'Insufficient stock for %. Available: %, Requested: %.', v_item_name, v_item_curr_qty, v_base_qty;
    end if;
    if length(v_reason) < 3 then
      raise exception 'A reason is required when overriding into negative stock.';
    end if;
    v_is_neg_override := true;
  end if;

  v_remaining_to_deduct := v_base_qty;
  v_running_balance := v_item_curr_qty;

  if v_batch_id is not null then
    -- Specific batch deduction
    select id, remaining_qty, unit_cost into v_batch_row_id, v_batch_rem_qty, v_batch_cost
    from public.inventory_batches
    where id = v_batch_id and business_id = v_business_id and inventory_item_id = v_item_id
    for update;

    if v_batch_row_id is null then
      raise exception 'Specified inventory batch not found.';
    end if;

    v_deduct_qty := case
      when v_batch_rem_qty >= v_remaining_to_deduct then v_remaining_to_deduct
      when v_allow_negative then v_remaining_to_deduct
      else 0
    end;
    if v_deduct_qty = 0 and not v_allow_negative then
      raise exception 'Insufficient quantity in selected batch. Available: %, Requested: %.', v_batch_rem_qty, v_remaining_to_deduct;
    end if;

    update public.inventory_batches
    set remaining_qty = greatest(remaining_qty - v_deduct_qty, 0),
        status = case when remaining_qty - v_deduct_qty <= 0 then 'depleted' else status end,
        updated_at = now()
    where id = v_batch_row_id;

    v_running_balance := round(v_running_balance - v_deduct_qty, 4);
    v_total_cost := round(v_deduct_qty * v_batch_cost, 2);
    v_alloc_total_cost := v_total_cost;

    insert into public.stock_movements (
      business_id, location_id, inventory_item_id, batch_id,
      movement_type, direction, quantity, unit_id, unit_cost, total_cost,
      balance_after, source_location_id, destination_location_id,
      reference_type, reference_id, reference_number, reason,
      is_negative_override, idempotency_key, created_by
    )
    values (
      v_business_id, v_location_id, v_item_id, v_batch_row_id,
      v_movement_type, 'out', v_deduct_qty, v_item_base_unit_id, v_batch_cost, v_total_cost,
      v_running_balance, v_source_loc_id, v_dest_loc_id,
      v_reference_type, v_reference_id, v_reference_number, v_reason,
      v_is_neg_override, v_idempotency_key, v_uid
    )
    returning id into v_first_movement_id;

    v_allocations := jsonb_build_array(jsonb_build_object('batch_id', v_batch_row_id, 'qty', v_deduct_qty, 'unit_cost', v_batch_cost));
    v_remaining_to_deduct := 0;
  else
    -- FEFO deduction across active batches ordered by earliest expiry first
    for v_batch_row_id, v_batch_rem_qty, v_batch_cost in
      select id, remaining_qty, unit_cost
      from public.inventory_batches
      where business_id = v_business_id
        and location_id = v_location_id
        and inventory_item_id = v_item_id
        and status = 'active'
        and remaining_qty > 0
      order by expiry_date asc nulls last, created_at asc
      for update
    loop
      exit when v_remaining_to_deduct <= 0;

      v_deduct_qty := least(v_batch_rem_qty, v_remaining_to_deduct);
      update public.inventory_batches
      set remaining_qty = round(remaining_qty - v_deduct_qty, 4),
          status = case when round(remaining_qty - v_deduct_qty, 4) <= 0 then 'depleted' else status end,
          updated_at = now()
      where id = v_batch_row_id;

      v_running_balance := round(v_running_balance - v_deduct_qty, 4);
      v_total_cost := round(v_deduct_qty * v_batch_cost, 2);
      v_alloc_total_cost := round(v_alloc_total_cost + v_total_cost, 2);

      insert into public.stock_movements (
        business_id, location_id, inventory_item_id, batch_id,
        movement_type, direction, quantity, unit_id, unit_cost, total_cost,
        balance_after, source_location_id, destination_location_id,
        reference_type, reference_id, reference_number, reason,
        is_negative_override, idempotency_key, created_by
      )
      values (
        v_business_id, v_location_id, v_item_id, v_batch_row_id,
        v_movement_type, 'out', v_deduct_qty, v_item_base_unit_id, v_batch_cost, v_total_cost,
        v_running_balance, v_source_loc_id, v_dest_loc_id,
        v_reference_type, v_reference_id, v_reference_number, v_reason,
        false,
        case when v_first_movement_id is null then v_idempotency_key else null end,
        v_uid
      )
      returning id into v_movement_id;

      if v_first_movement_id is null then
        v_first_movement_id := v_movement_id;
      end if;

      v_allocations := v_allocations || jsonb_build_object('batch_id', v_batch_row_id, 'qty', v_deduct_qty, 'unit_cost', v_batch_cost);
      v_remaining_to_deduct := round(v_remaining_to_deduct - v_deduct_qty, 4);
    end loop;

    -- Handle residual deduction if negative stock override allowed
    if v_remaining_to_deduct > 0 then
      if not v_allow_negative then
        raise exception 'Insufficient active batch stock for %. Shortfall: %.', v_item_name, v_remaining_to_deduct;
      end if;

      v_running_balance := round(v_running_balance - v_remaining_to_deduct, 4);
      v_total_cost := round(v_remaining_to_deduct * v_item_avg_cost, 2);
      v_alloc_total_cost := round(v_alloc_total_cost + v_total_cost, 2);
      v_is_neg_override := true;

      insert into public.stock_movements (
        business_id, location_id, inventory_item_id, batch_id,
        movement_type, direction, quantity, unit_id, unit_cost, total_cost,
        balance_after, source_location_id, destination_location_id,
        reference_type, reference_id, reference_number, reason,
        is_negative_override, idempotency_key, created_by
      )
      values (
        v_business_id, v_location_id, v_item_id, null,
        v_movement_type, 'out', v_remaining_to_deduct, v_item_base_unit_id, v_item_avg_cost, v_total_cost,
        v_running_balance, v_source_loc_id, v_dest_loc_id,
        v_reference_type, v_reference_id, v_reference_number, v_reason,
        true,
        case when v_first_movement_id is null then v_idempotency_key else null end,
        v_uid
      )
      returning id into v_movement_id;

      if v_first_movement_id is null then
        v_first_movement_id := v_movement_id;
      end if;

      v_allocations := v_allocations || jsonb_build_object('batch_id', null, 'qty', v_remaining_to_deduct, 'unit_cost', v_item_avg_cost);
    end if;
  end if;

  update public.inventory_items
  set current_qty = v_new_qty,
      updated_at = now()
  where id = v_item_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'inventory', 'stock_' || v_movement_type, 'stock_movement', v_first_movement_id,
    case when v_is_neg_override then 'warning' else 'info' end,
    jsonb_build_object(
      'item_id', v_item_id,
      'qty', v_base_qty,
      'balance_after', v_new_qty,
      'total_cost', v_alloc_total_cost,
      'is_negative_override', v_is_neg_override,
      'reason', v_reason
    )
  );

  return jsonb_build_object(
    'duplicate', false,
    'movement_id', v_first_movement_id,
    'balance_after', v_new_qty,
    'total_cost', v_alloc_total_cost,
    'unit_cost', case when v_base_qty > 0 then round(v_alloc_total_cost / v_base_qty, 4) else 0 end,
    'is_negative_override', v_is_neg_override,
    'allocations', v_allocations
  );
end;
$$;

revoke all on function public.rpc_post_stock_movement(jsonb) from public, anon;
grant execute on function public.rpc_post_stock_movement(jsonb) to authenticated;

-- 2. rpc_record_wastage: Atomically records wastage & FEFO-deducts inventory
create or replace function public.rpc_record_wastage(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_item_id uuid := (p_payload ->> 'inventory_item_id')::uuid;
  v_batch_id uuid := nullif(coalesce(p_payload ->> 'batch_id', ''), '')::uuid;
  v_prod_batch_id uuid := nullif(coalesce(p_payload ->> 'production_batch_id', ''), '')::uuid;
  v_wastage_type text := coalesce(nullif(p_payload ->> 'wastage_type', ''), 'spoilage');
  v_qty numeric(14,4) := round(coalesce((p_payload ->> 'quantity')::numeric, 0), 4);
  v_unit_id uuid;
  v_reason text := coalesce(trim(p_payload ->> 'reason'), '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_id uuid;
  v_mov_type text;
  v_mov_res jsonb;
  v_mov_id uuid;
  v_unit_cost numeric(14,4);
  v_est_loss numeric(14,2);
  v_wastage_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (
    (select private.has_permission('production.qc'))
    or (select private.has_permission('production.execute'))
    or (select private.has_permission('inventory.adjust'))
  ) then
    raise exception 'Insufficient permission to record wastage.';
  end if;
  if length(v_reason) < 3 then
    raise exception 'Please provide a reason for the wastage.';
  end if;

  if v_idempotency_key is not null then
    select id into v_existing_id from public.wastage_records
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'wastage_id', v_existing_id);
    end if;
  end if;

  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  select base_unit_id into v_unit_id from public.inventory_items
  where id = v_item_id and business_id = v_business_id;
  if v_unit_id is null then
    raise exception 'Inventory item not found.';
  end if;
  v_unit_id := coalesce(nullif(coalesce(p_payload ->> 'unit_id', ''), '')::uuid, v_unit_id);

  v_mov_type := case when v_wastage_type = 'expiry' then 'expiry_write_off' else 'wastage' end;

  v_mov_res := public.rpc_post_stock_movement(jsonb_build_object(
    'location_id', v_location_id,
    'inventory_item_id', v_item_id,
    'batch_id', v_batch_id,
    'movement_type', v_mov_type,
    'quantity', v_qty,
    'unit_id', v_unit_id,
    'reference_type', case when v_prod_batch_id is not null then 'production_batch' else 'wastage' end,
    'reference_id', v_prod_batch_id,
    'reason', v_reason,
    'idempotency_key', case when v_idempotency_key is not null then 'wst_' || v_idempotency_key else null end
  ));

  v_mov_id := (v_mov_res ->> 'movement_id')::uuid;
  v_unit_cost := coalesce((v_mov_res ->> 'unit_cost')::numeric, 0);
  v_est_loss := coalesce((v_mov_res ->> 'total_cost')::numeric, 0);

  insert into public.wastage_records (
    business_id, location_id, inventory_item_id, batch_id, production_batch_id,
    wastage_type, quantity, unit_id, unit_cost, estimated_loss, reason,
    stock_movement_id, recorded_by, idempotency_key
  )
  values (
    v_business_id, v_location_id, v_item_id, v_batch_id, v_prod_batch_id,
    v_wastage_type, v_qty, v_unit_id, v_unit_cost, v_est_loss, v_reason,
    v_mov_id, v_uid, v_idempotency_key
  )
  returning id into v_wastage_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'production', 'record_wastage', 'wastage_record', v_wastage_id, 'warning',
    jsonb_build_object('item_id', v_item_id, 'wastage_type', v_wastage_type, 'qty', v_qty, 'estimated_loss', v_est_loss, 'reason', v_reason)
  );

  return jsonb_build_object(
    'duplicate', false,
    'wastage_id', v_wastage_id,
    'stock_movement_id', v_mov_id,
    'estimated_loss', v_est_loss
  );
end;
$$;

revoke all on function public.rpc_record_wastage(jsonb) from public, anon;
grant execute on function public.rpc_record_wastage(jsonb) to authenticated;

-- 3. rpc_create_production_batch: Scales recipe version, creates batch, planned consumption, optional reservations & default kitchen tasks
create or replace function public.rpc_create_production_batch(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_plan_id uuid := nullif(coalesce(p_payload ->> 'plan_id', ''), '')::uuid;
  v_order_id uuid := nullif(coalesce(p_payload ->> 'order_id', ''), '')::uuid;
  v_recipe_id uuid := (p_payload ->> 'recipe_id')::uuid;
  v_version_id uuid := nullif(coalesce(p_payload ->> 'recipe_version_id', ''), '')::uuid;
  v_scale numeric(14,4) := round(coalesce((p_payload ->> 'scale_factor')::numeric, 1), 4);
  v_reserve boolean := coalesce((p_payload ->> 'reserve_ingredients')::boolean, false);
  v_scheduled_date date := coalesce(nullif(p_payload ->> 'scheduled_date', '')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_assigned_to uuid := nullif(coalesce(p_payload ->> 'assigned_to', ''), '')::uuid;
  v_notes text := coalesce(p_payload ->> 'notes', '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_id uuid;
  v_existing_num text;
  v_product_id uuid;
  v_finished_item_id uuid;
  v_yield_qty numeric(14,4);
  v_labor_cost numeric(14,2);
  v_pkg_cost numeric(14,2);
  v_overhead_cost numeric(14,2);
  v_planned_output numeric(14,4);
  v_batch_number text;
  v_batch_id uuid;
  v_batch_status text := 'planned';
  v_planned_total numeric(14,2) := 0;
  v_ing_item_id uuid;
  v_ing_qty numeric(14,4);
  v_ing_unit_id uuid;
  v_ing_wastage numeric(5,2);
  v_ing_base_unit_id uuid;
  v_ing_avg_cost numeric(14,4);
  v_conv numeric(18,6);
  v_scaled_qty numeric(14,4);
  v_line_cost numeric(14,2);
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (select private.has_permission('production.plan')) then
    raise exception 'Insufficient permission to plan production batches.';
  end if;
  if v_scale <= 0 then
    raise exception 'Scale factor must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id, batch_number into v_existing_id, v_existing_num
    from public.production_batches
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'batch_id', v_existing_id, 'batch_number', v_existing_num);
    end if;
  end if;

  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  select product_id, coalesce(v_version_id, current_version_id)
  into v_product_id, v_version_id
  from public.recipes
  where id = v_recipe_id and business_id = v_business_id;

  if v_version_id is null then
    raise exception 'Recipe or active recipe version not found.';
  end if;

  select yield_qty, labor_cost_per_batch, packaging_cost_per_batch, overhead_cost_per_batch
  into v_yield_qty, v_labor_cost, v_pkg_cost, v_overhead_cost
  from public.recipe_versions
  where id = v_version_id and recipe_id = v_recipe_id and business_id = v_business_id;

  if v_yield_qty is null then
    raise exception 'Recipe version not found.';
  end if;

  if v_product_id is not null then
    select id into v_finished_item_id
    from public.inventory_items
    where business_id = v_business_id and linked_product_id = v_product_id and item_type = 'finished_good'
    limit 1;
  end if;

  v_finished_item_id := coalesce(nullif(coalesce(p_payload ->> 'finished_item_id', ''), '')::uuid, v_finished_item_id);
  v_planned_output := round(v_yield_qty * v_scale, 4);
  v_batch_number := private.next_doc_number(v_business_id, 'prod', 'PRD');
  if v_reserve then
    v_batch_status := 'ingredients_reserved';
  end if;

  insert into public.production_batches (
    business_id, location_id, plan_id, order_id, recipe_id, recipe_version_id,
    product_id, finished_item_id, batch_number, status, scale_factor,
    planned_output_qty, scheduled_date, assigned_to, notes, idempotency_key, created_by
  )
  values (
    v_business_id, v_location_id, v_plan_id, v_order_id, v_recipe_id, v_version_id,
    v_product_id, v_finished_item_id, v_batch_number, v_batch_status, v_scale,
    v_planned_output, v_scheduled_date, v_assigned_to, v_notes, v_idempotency_key, v_uid
  )
  returning id into v_batch_id;

  -- Aggregate scaled ingredient consumption
  v_planned_total := round((v_labor_cost + v_pkg_cost + v_overhead_cost) * v_scale, 2);

  for v_ing_item_id, v_ing_qty, v_ing_unit_id, v_ing_wastage, v_ing_base_unit_id, v_ing_avg_cost in
    select ri.inventory_item_id, ri.quantity, ri.unit_id, ri.wastage_percent, ii.base_unit_id, ii.avg_unit_cost
    from public.recipe_ingredients ri
    join public.inventory_items ii on ii.id = ri.inventory_item_id
    where ri.recipe_version_id = v_version_id and ri.business_id = v_business_id
    order by ri.sort_order asc
  loop
    v_conv := 1;
    if v_ing_unit_id <> v_ing_base_unit_id then
      select factor into v_conv
      from public.unit_conversions
      where business_id = v_business_id
        and from_unit_id = v_ing_unit_id
        and to_unit_id = v_ing_base_unit_id
        and (inventory_item_id = v_ing_item_id or inventory_item_id is null)
      order by case when inventory_item_id is not null then 0 else 1 end
      limit 1;
      if v_conv is null then
        select (1.0 / factor) into v_conv
        from public.unit_conversions
        where business_id = v_business_id
          and from_unit_id = v_ing_base_unit_id
          and to_unit_id = v_ing_unit_id
          and (inventory_item_id = v_ing_item_id or inventory_item_id is null)
        order by case when inventory_item_id is not null then 0 else 1 end
        limit 1;
      end if;
      v_conv := coalesce(v_conv, 1);
    end if;

    v_scaled_qty := round(v_ing_qty * v_conv * v_scale * (1 + v_ing_wastage / 100.0), 4);
    v_line_cost := round(v_scaled_qty * v_ing_avg_cost, 2);
    v_planned_total := round(v_planned_total + v_line_cost, 2);

    insert into public.production_consumption (
      business_id, production_batch_id, inventory_item_id, unit_id,
      planned_qty, actual_qty, unit_cost_snapshot, total_cost
    )
    values (
      v_business_id, v_batch_id, v_ing_item_id, v_ing_base_unit_id,
      v_scaled_qty, v_scaled_qty, v_ing_avg_cost, v_line_cost
    )
    on conflict (production_batch_id, inventory_item_id)
    do update set
      planned_qty = public.production_consumption.planned_qty + excluded.planned_qty,
      actual_qty = public.production_consumption.actual_qty + excluded.actual_qty,
      total_cost = public.production_consumption.total_cost + excluded.total_cost;

    if v_reserve then
      insert into public.stock_reservations (
        business_id, location_id, inventory_item_id, reference_type,
        reference_id, reserved_qty, status, created_by
      )
      values (
        v_business_id, v_location_id, v_ing_item_id, 'production_batch',
        v_batch_id, v_scaled_qty, 'active', v_uid
      );

      update public.inventory_items
      set reserved_qty = reserved_qty + v_scaled_qty,
          updated_at = now()
      where id = v_ing_item_id;
    end if;
  end loop;

  update public.production_batches
  set planned_cost = v_planned_total
  where id = v_batch_id;

  -- Default kitchen workflow tasks
  insert into public.production_tasks (business_id, production_batch_id, title, stage, assigned_to, sort_order) values
    (v_business_id, v_batch_id, 'Weigh & stage ingredients', 'prep', v_assigned_to, 1),
    (v_business_id, v_batch_id, 'Mix batter / dough', 'mixing', v_assigned_to, 2),
    (v_business_id, v_batch_id, 'Bake / prepare batch', 'baking', v_assigned_to, 3),
    (v_business_id, v_batch_id, 'Cool & finish', 'cooling', v_assigned_to, 4),
    (v_business_id, v_batch_id, 'Quality check & pack', 'qc', v_assigned_to, 5);

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'production', 'create_batch', 'production_batch', v_batch_id, 'info',
    jsonb_build_object('batch_number', v_batch_number, 'scale_factor', v_scale, 'planned_output_qty', v_planned_output, 'reserved', v_reserve)
  );

  return jsonb_build_object(
    'duplicate', false,
    'batch_id', v_batch_id,
    'batch_number', v_batch_number,
    'planned_output_qty', v_planned_output,
    'planned_cost', v_planned_total
  );
end;
$$;

revoke all on function public.rpc_create_production_batch(jsonb) from public, anon;
grant execute on function public.rpc_create_production_batch(jsonb) to authenticated;

-- 4. rpc_complete_production_batch: Atomic FEFO consumption, cost snapshot freeze & finished goods receipt
create or replace function public.rpc_complete_production_batch(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_batch_id uuid := (p_payload ->> 'production_batch_id')::uuid;
  v_actual_output numeric(14,4) := round(coalesce((p_payload ->> 'actual_output_qty')::numeric, 0), 4);
  v_rejected_qty numeric(14,4) := round(coalesce((p_payload ->> 'rejected_qty')::numeric, 0), 4);
  v_finished_expiry date := nullif(coalesce(p_payload ->> 'finished_expiry_date', ''), '')::date;
  v_actuals jsonb := coalesce(p_payload -> 'consumptions', '[]'::jsonb);
  v_notes text := coalesce(p_payload ->> 'notes', '');
  v_b_status text;
  v_b_number text;
  v_b_loc_id uuid;
  v_b_recipe_id uuid;
  v_b_version_id uuid;
  v_b_product_id uuid;
  v_b_finished_item_id uuid;
  v_b_scale numeric(14,4);
  v_labor_cost numeric(14,2);
  v_pkg_cost numeric(14,2);
  v_overhead_cost numeric(14,2);
  v_selling_price numeric(14,2);
  v_cons_id uuid;
  v_cons_item_id uuid;
  v_cons_unit_id uuid;
  v_cons_actual numeric(14,4);
  v_override_item jsonb;
  v_mov_res jsonb;
  v_line_cost numeric(14,2);
  v_line_unit_cost numeric(14,4);
  v_total_ing_cost numeric(14,2) := 0;
  v_scaled_labor numeric(14,2);
  v_scaled_pkg numeric(14,2);
  v_scaled_overhead numeric(14,2);
  v_total_batch_cost numeric(14,2);
  v_unit_cost numeric(14,4);
  v_snapshot_id uuid;
  v_breakdown jsonb := '[]'::jsonb;
  v_res_id uuid;
  v_res_item_id uuid;
  v_res_rem numeric(14,4);
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (
    (select private.has_permission('production.execute'))
    or (select private.has_permission('production.plan'))
    or (select private.has_permission('production.qc'))
  ) then
    raise exception 'Insufficient permission to complete production batch.';
  end if;
  if v_actual_output <= 0 then
    raise exception 'Actual output quantity must be greater than zero.';
  end if;

  -- Lock batch row to prevent double completion
  select status, batch_number, location_id, recipe_id, recipe_version_id,
         product_id, finished_item_id, scale_factor
  into v_b_status, v_b_number, v_b_loc_id, v_b_recipe_id, v_b_version_id,
       v_b_product_id, v_b_finished_item_id, v_b_scale
  from public.production_batches
  where id = v_batch_id and business_id = v_business_id
  for update;

  if v_b_number is null then
    raise exception 'Production batch not found.';
  end if;
  if v_b_status = 'completed' then
    return jsonb_build_object('duplicate', true, 'batch_id', v_batch_id, 'batch_number', v_b_number);
  end if;
  if v_b_status in ('cancelled', 'rejected') then
    raise exception 'Cannot complete a % batch.', v_b_status;
  end if;

  select labor_cost_per_batch, packaging_cost_per_batch, overhead_cost_per_batch
  into v_labor_cost, v_pkg_cost, v_overhead_cost
  from public.recipe_versions
  where id = v_b_version_id;

  if v_b_product_id is not null then
    select selling_price into v_selling_price from public.products where id = v_b_product_id;
  end if;

  -- Apply optional actual quantity overrides
  if jsonb_typeof(v_actuals) = 'array' and jsonb_array_length(v_actuals) > 0 then
    for v_override_item in select * from jsonb_array_elements(v_actuals) loop
      update public.production_consumption
      set actual_qty = round(greatest(coalesce((v_override_item ->> 'actual_qty')::numeric, actual_qty), 0), 4),
          updated_at = now()
      where production_batch_id = v_batch_id
        and inventory_item_id = (v_override_item ->> 'inventory_item_id')::uuid
        and business_id = v_business_id;
    end loop;
  end if;

  -- Consume raw materials via FEFO & capture actual batch costs
  for v_cons_id, v_cons_item_id, v_cons_unit_id, v_cons_actual in
    select id, inventory_item_id, unit_id, actual_qty
    from public.production_consumption
    where production_batch_id = v_batch_id and business_id = v_business_id
  loop
    if v_cons_actual > 0 then
      v_mov_res := public.rpc_post_stock_movement(jsonb_build_object(
        'location_id', v_b_loc_id,
        'inventory_item_id', v_cons_item_id,
        'movement_type', 'production_consume',
        'quantity', v_cons_actual,
        'unit_id', v_cons_unit_id,
        'reference_type', 'production_batch',
        'reference_id', v_batch_id,
        'reference_number', v_b_number,
        'reason', 'Production consumption for batch ' || v_b_number,
        'idempotency_key', 'prd_cons_' || v_batch_id::text || '_' || v_cons_item_id::text
      ));

      v_line_cost := coalesce((v_mov_res ->> 'total_cost')::numeric, 0);
      v_line_unit_cost := coalesce((v_mov_res ->> 'unit_cost')::numeric, 0);
      v_total_ing_cost := round(v_total_ing_cost + v_line_cost, 2);

      update public.production_consumption
      set unit_cost_snapshot = v_line_unit_cost,
          total_cost = v_line_cost,
          updated_at = now()
      where id = v_cons_id;

      v_breakdown := v_breakdown || jsonb_build_object(
        'inventory_item_id', v_cons_item_id,
        'actual_qty', v_cons_actual,
        'unit_cost', v_line_unit_cost,
        'total_cost', v_line_cost
      );
    end if;
  end loop;

  -- Release any active stock reservations tied to this batch
  for v_res_id, v_res_item_id, v_res_rem in
    select id, inventory_item_id, greatest(reserved_qty - consumed_qty, 0)
    from public.stock_reservations
    where business_id = v_business_id
      and reference_type = 'production_batch'
      and reference_id = v_batch_id
      and status in ('active', 'partially_consumed')
  loop
    update public.stock_reservations
    set consumed_qty = reserved_qty,
        status = 'consumed',
        updated_at = now()
    where id = v_res_id;

    update public.inventory_items
    set reserved_qty = greatest(reserved_qty - v_res_rem, 0),
        updated_at = now()
    where id = v_res_item_id;
  end loop;

  v_scaled_labor := round(coalesce(v_labor_cost, 0) * v_b_scale, 2);
  v_scaled_pkg := round(coalesce(v_pkg_cost, 0) * v_b_scale, 2);
  v_scaled_overhead := round(coalesce(v_overhead_cost, 0) * v_b_scale, 2);
  v_total_batch_cost := round(v_total_ing_cost + v_scaled_labor + v_scaled_pkg + v_scaled_overhead, 2);
  v_unit_cost := round(v_total_batch_cost / v_actual_output, 4);

  -- Freeze immutable recipe_cost_snapshot (historical ingredient costs never mutate later!)
  insert into public.recipe_cost_snapshots (
    business_id, recipe_id, recipe_version_id, production_batch_id,
    snapshot_type, yield_qty, ingredient_cost, packaging_cost,
    labor_cost, overhead_cost, total_batch_cost, cost_per_unit,
    selling_price_snapshot, line_breakdown, created_by
  )
  values (
    v_business_id, v_b_recipe_id, v_b_version_id, v_batch_id,
    'production_actual', v_actual_output, v_total_ing_cost, v_scaled_pkg,
    v_scaled_labor, v_scaled_overhead, v_total_batch_cost, v_unit_cost,
    v_selling_price, v_breakdown, v_uid
  )
  returning id into v_snapshot_id;

  -- Post finished goods inventory strictly ON completion
  if v_b_finished_item_id is not null then
    perform public.rpc_post_stock_movement(jsonb_build_object(
      'location_id', v_b_loc_id,
      'inventory_item_id', v_b_finished_item_id,
      'movement_type', 'production_output',
      'quantity', v_actual_output,
      'unit_cost', v_unit_cost,
      'batch_number', 'FG-' || v_b_number,
      'expiry_date', v_finished_expiry,
      'reference_type', 'production_batch',
      'reference_id', v_batch_id,
      'reference_number', v_b_number,
      'reason', 'Finished goods output from batch ' || v_b_number,
      'idempotency_key', 'prd_out_' || v_batch_id::text
    ));
  end if;

  update public.production_batches
  set status = 'completed',
      actual_output_qty = v_actual_output,
      rejected_qty = v_rejected_qty,
      actual_cost = v_total_batch_cost,
      actual_unit_cost = v_unit_cost,
      cost_snapshot_id = v_snapshot_id,
      completed_at = now(),
      notes = case when length(trim(v_notes)) > 0 then v_notes else notes end,
      updated_at = now()
  where id = v_batch_id;

  -- Log rejected output into wastage_records when finished_item_id is mapped
  if v_rejected_qty > 0 and v_b_finished_item_id is not null then
    insert into public.wastage_records (
      business_id, location_id, inventory_item_id, production_batch_id,
      wastage_type, quantity, unit_id, unit_cost, estimated_loss, reason, recorded_by
    )
    select
      v_business_id, v_b_loc_id, v_b_finished_item_id, v_batch_id,
      'quality_reject', v_rejected_qty, base_unit_id, v_unit_cost,
      round(v_rejected_qty * v_unit_cost, 2),
      'Rejected units during completion of batch ' || v_b_number,
      v_uid
    from public.inventory_items
    where id = v_b_finished_item_id;
  end if;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'production', 'complete_batch', 'production_batch', v_batch_id, 'info',
    jsonb_build_object(
      'batch_number', v_b_number,
      'actual_output_qty', v_actual_output,
      'rejected_qty', v_rejected_qty,
      'actual_cost', v_total_batch_cost,
      'actual_unit_cost', v_unit_cost,
      'cost_snapshot_id', v_snapshot_id
    )
  );

  return jsonb_build_object(
    'duplicate', false,
    'batch_id', v_batch_id,
    'batch_number', v_b_number,
    'actual_cost', v_total_batch_cost,
    'actual_unit_cost', v_unit_cost,
    'cost_snapshot_id', v_snapshot_id
  );
end;
$$;

revoke all on function public.rpc_complete_production_batch(jsonb) from public, anon;
grant execute on function public.rpc_complete_production_batch(jsonb) to authenticated;
