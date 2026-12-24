-- Phase 4 Migration 0008: Inventory Ledger, Versioned Recipes & Costing, Production & Wastage
-- 20 relational tables with explicit FK indexes, NUMERIC precision, and append-only triggers.

-- ============================================================
-- A. INVENTORY TABLES (9)
-- ============================================================

create table if not exists public.inventory_categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  slug text not null,
  description text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, slug)
);

create index if not exists idx_inventory_categories_business_id
  on public.inventory_categories(business_id);

create table if not exists public.inventory_units (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  code text not null,
  name text not null,
  unit_type text not null check (unit_type in ('weight', 'volume', 'count', 'pack')),
  is_base boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, code)
);

create index if not exists idx_inventory_units_business_id
  on public.inventory_units(business_id);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category_id uuid references public.inventory_categories(id) on delete set null,
  name text not null,
  sku text not null,
  item_type text not null default 'raw_material' check (
    item_type in (
      'raw_material', 'dairy', 'chocolate', 'dry_ingredient',
      'fruit', 'packaging', 'consumable', 'semi_finished', 'finished_good'
    )
  ),
  base_unit_id uuid not null references public.inventory_units(id) on delete restrict,
  linked_product_id uuid references public.products(id) on delete set null,
  current_qty numeric(14,4) not null default 0,
  reserved_qty numeric(14,4) not null default 0,
  reorder_level numeric(14,4) not null default 0,
  min_stock numeric(14,4) not null default 0,
  max_stock numeric(14,4),
  last_purchase_cost numeric(14,4) not null default 0,
  avg_unit_cost numeric(14,4) not null default 0,
  gst_rate_percent numeric(5,2) not null default 0 check (gst_rate_percent >= 0 and gst_rate_percent <= 100),
  storage_location text not null default '',
  track_batches boolean not null default true,
  track_expiry boolean not null default false,
  is_active boolean not null default true,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, sku)
);

create index if not exists idx_inventory_items_business_id on public.inventory_items(business_id);
create index if not exists idx_inventory_items_category_id on public.inventory_items(category_id);
create index if not exists idx_inventory_items_base_unit_id on public.inventory_items(base_unit_id);
create index if not exists idx_inventory_items_linked_product_id on public.inventory_items(linked_product_id);
create index if not exists idx_inventory_items_type on public.inventory_items(business_id, item_type);

create table if not exists public.unit_conversions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  inventory_item_id uuid references public.inventory_items(id) on delete cascade,
  from_unit_id uuid not null references public.inventory_units(id) on delete restrict,
  to_unit_id uuid not null references public.inventory_units(id) on delete restrict,
  factor numeric(18,6) not null check (factor > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (from_unit_id <> to_unit_id)
);

create unique index if not exists uq_unit_conversions_scope
  on public.unit_conversions (
    business_id,
    coalesce(inventory_item_id, '00000000-0000-0000-0000-000000000000'::uuid),
    from_unit_id,
    to_unit_id
  );
create index if not exists idx_unit_conversions_item_id on public.unit_conversions(inventory_item_id);
create index if not exists idx_unit_conversions_from_unit_id on public.unit_conversions(from_unit_id);
create index if not exists idx_unit_conversions_to_unit_id on public.unit_conversions(to_unit_id);

create table if not exists public.inventory_batches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  batch_number text not null,
  manufacturing_date date,
  expiry_date date,
  received_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  initial_qty numeric(14,4) not null default 0 check (initial_qty >= 0),
  remaining_qty numeric(14,4) not null default 0 check (remaining_qty >= 0),
  unit_cost numeric(14,4) not null default 0 check (unit_cost >= 0),
  status text not null default 'active' check (status in ('active', 'depleted', 'expired', 'quarantined')),
  source_ref_type text,
  source_ref_id uuid,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, location_id, inventory_item_id, batch_number)
);

create index if not exists idx_inventory_batches_business_id on public.inventory_batches(business_id);
create index if not exists idx_inventory_batches_location_id on public.inventory_batches(location_id);
create index if not exists idx_inventory_batches_item_id on public.inventory_batches(inventory_item_id);
create index if not exists idx_inventory_batches_expiry on public.inventory_batches(business_id, expiry_date);
create index if not exists idx_inventory_batches_fefo on public.inventory_batches(business_id, inventory_item_id, status, expiry_date);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  batch_id uuid references public.inventory_batches(id) on delete restrict,
  movement_type text not null check (
    movement_type in (
      'opening', 'receipt', 'issue', 'transfer_in', 'transfer_out',
      'adjustment_in', 'adjustment_out', 'production_consume', 'production_output',
      'wastage', 'expiry_write_off', 'return_in', 'return_out'
    )
  ),
  direction text not null check (direction in ('in', 'out')),
  quantity numeric(14,4) not null check (quantity > 0),
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  unit_cost numeric(14,4) not null default 0 check (unit_cost >= 0),
  total_cost numeric(14,2) not null default 0 check (total_cost >= 0),
  balance_after numeric(14,4) not null,
  source_location_id uuid references public.locations(id) on delete set null,
  destination_location_id uuid references public.locations(id) on delete set null,
  reference_type text,
  reference_id uuid,
  reference_number text,
  reason text not null default '',
  is_negative_override boolean not null default false,
  idempotency_key text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_stock_movements_idempotency
  on public.stock_movements(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_stock_movements_business_id on public.stock_movements(business_id);
create index if not exists idx_stock_movements_location_id on public.stock_movements(location_id);
create index if not exists idx_stock_movements_item_id on public.stock_movements(inventory_item_id);
create index if not exists idx_stock_movements_batch_id on public.stock_movements(batch_id);
create index if not exists idx_stock_movements_unit_id on public.stock_movements(unit_id);
create index if not exists idx_stock_movements_source_loc on public.stock_movements(source_location_id);
create index if not exists idx_stock_movements_dest_loc on public.stock_movements(destination_location_id);
create index if not exists idx_stock_movements_created_by on public.stock_movements(created_by);
create index if not exists idx_stock_movements_created_at on public.stock_movements(business_id, created_at desc);

create table if not exists public.stock_reservations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  batch_id uuid references public.inventory_batches(id) on delete set null,
  reference_type text not null check (reference_type in ('order', 'production_batch', 'event')),
  reference_id uuid not null,
  reserved_qty numeric(14,4) not null check (reserved_qty > 0),
  consumed_qty numeric(14,4) not null default 0 check (consumed_qty >= 0),
  status text not null default 'active' check (status in ('active', 'partially_consumed', 'consumed', 'released')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_stock_reservations_business_id on public.stock_reservations(business_id);
create index if not exists idx_stock_reservations_location_id on public.stock_reservations(location_id);
create index if not exists idx_stock_reservations_item_id on public.stock_reservations(inventory_item_id);
create index if not exists idx_stock_reservations_batch_id on public.stock_reservations(batch_id);
create index if not exists idx_stock_reservations_created_by on public.stock_reservations(created_by);
create index if not exists idx_stock_reservations_ref on public.stock_reservations(business_id, reference_type, reference_id);

create table if not exists public.stock_counts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  count_number text not null,
  status text not null default 'draft' check (status in ('draft', 'in_progress', 'completed', 'cancelled')),
  count_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, count_number)
);

create index if not exists idx_stock_counts_business_id on public.stock_counts(business_id);
create index if not exists idx_stock_counts_location_id on public.stock_counts(location_id);
create index if not exists idx_stock_counts_created_by on public.stock_counts(created_by);
create index if not exists idx_stock_counts_approved_by on public.stock_counts(approved_by);

create table if not exists public.stock_count_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  stock_count_id uuid not null references public.stock_counts(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  batch_id uuid references public.inventory_batches(id) on delete set null,
  system_qty numeric(14,4) not null default 0,
  counted_qty numeric(14,4) not null default 0,
  variance_qty numeric(14,4) generated always as (counted_qty - system_qty) stored,
  adjustment_reason text not null default '',
  adjusted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_stock_count_items_business_id on public.stock_count_items(business_id);
create index if not exists idx_stock_count_items_count_id on public.stock_count_items(stock_count_id);
create index if not exists idx_stock_count_items_item_id on public.stock_count_items(inventory_item_id);
create index if not exists idx_stock_count_items_batch_id on public.stock_count_items(batch_id);

-- ============================================================
-- B. RECIPES & COSTING TABLES (5)
-- ============================================================

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  code text not null,
  description text not null default '',
  current_version_id uuid,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, code)
);

create index if not exists idx_recipes_business_id on public.recipes(business_id);
create index if not exists idx_recipes_product_id on public.recipes(product_id);
create index if not exists idx_recipes_created_by on public.recipes(created_by);

create table if not exists public.recipe_versions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  version_number int not null check (version_number > 0),
  version_label text not null default '',
  status text not null default 'active' check (status in ('draft', 'active', 'archived')),
  yield_qty numeric(14,4) not null check (yield_qty > 0),
  yield_unit_id uuid not null references public.inventory_units(id) on delete restrict,
  portion_size text not null default '',
  instructions text not null default '',
  baking_temp_c numeric(6,2),
  baking_duration_minutes int,
  cooling_time_minutes int,
  labor_time_minutes int not null default 0,
  labor_cost_per_batch numeric(14,2) not null default 0 check (labor_cost_per_batch >= 0),
  packaging_cost_per_batch numeric(14,2) not null default 0 check (packaging_cost_per_batch >= 0),
  overhead_cost_per_batch numeric(14,2) not null default 0 check (overhead_cost_per_batch >= 0),
  shelf_life_hours int,
  storage_instructions text not null default '',
  equipment_notes text not null default '',
  change_notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recipe_id, version_number)
);

create index if not exists idx_recipe_versions_business_id on public.recipe_versions(business_id);
create index if not exists idx_recipe_versions_recipe_id on public.recipe_versions(recipe_id);
create index if not exists idx_recipe_versions_yield_unit_id on public.recipe_versions(yield_unit_id);
create index if not exists idx_recipe_versions_created_by on public.recipe_versions(created_by);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'fk_recipes_current_version'
  ) then
    alter table public.recipes
      add constraint fk_recipes_current_version
      foreign key (current_version_id) references public.recipe_versions(id) on delete set null;
  end if;
end $$;
create index if not exists idx_recipes_current_version_id on public.recipes(current_version_id);

create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  recipe_version_id uuid not null references public.recipe_versions(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  quantity numeric(14,4) not null check (quantity > 0),
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  wastage_percent numeric(5,2) not null default 0 check (wastage_percent >= 0 and wastage_percent <= 100),
  is_packaging boolean not null default false,
  notes text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_recipe_ingredients_business_id on public.recipe_ingredients(business_id);
create index if not exists idx_recipe_ingredients_version_id on public.recipe_ingredients(recipe_version_id);
create index if not exists idx_recipe_ingredients_item_id on public.recipe_ingredients(inventory_item_id);
create index if not exists idx_recipe_ingredients_unit_id on public.recipe_ingredients(unit_id);

create table if not exists public.recipe_cost_snapshots (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete restrict,
  recipe_version_id uuid not null references public.recipe_versions(id) on delete restrict,
  production_batch_id uuid,
  snapshot_type text not null default 'version_baseline' check (
    snapshot_type in ('version_baseline', 'production_actual', 'manual_snapshot')
  ),
  yield_qty numeric(14,4) not null check (yield_qty > 0),
  ingredient_cost numeric(14,2) not null default 0,
  packaging_cost numeric(14,2) not null default 0,
  labor_cost numeric(14,2) not null default 0,
  overhead_cost numeric(14,2) not null default 0,
  total_batch_cost numeric(14,2) not null default 0,
  cost_per_unit numeric(14,4) not null default 0,
  selling_price_snapshot numeric(14,2),
  line_breakdown jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_recipe_cost_snapshots_business_id on public.recipe_cost_snapshots(business_id);
create index if not exists idx_recipe_cost_snapshots_recipe_id on public.recipe_cost_snapshots(recipe_id);
create index if not exists idx_recipe_cost_snapshots_version_id on public.recipe_cost_snapshots(recipe_version_id);
create index if not exists idx_recipe_cost_snapshots_created_by on public.recipe_cost_snapshots(created_by);

create table if not exists public.recipe_cost_overrides (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete restrict,
  recipe_version_id uuid not null references public.recipe_versions(id) on delete restrict,
  calculated_unit_cost numeric(14,4) not null default 0,
  overridden_unit_cost numeric(14,4) not null check (overridden_unit_cost >= 0),
  reason text not null check (length(trim(reason)) >= 5),
  overridden_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_recipe_cost_overrides_business_id on public.recipe_cost_overrides(business_id);
create index if not exists idx_recipe_cost_overrides_recipe_id on public.recipe_cost_overrides(recipe_id);
create index if not exists idx_recipe_cost_overrides_version_id on public.recipe_cost_overrides(recipe_version_id);
create index if not exists idx_recipe_cost_overrides_by on public.recipe_cost_overrides(overridden_by);

-- ============================================================
-- C. PRODUCTION & WASTAGE TABLES (6)
-- ============================================================

create table if not exists public.production_plans (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  plan_number text not null,
  plan_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  shift_label text not null default 'Morning',
  status text not null default 'draft' check (status in ('draft', 'approved', 'in_progress', 'completed', 'cancelled')),
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, plan_number)
);

create index if not exists idx_production_plans_business_id on public.production_plans(business_id);
create index if not exists idx_production_plans_location_id on public.production_plans(location_id);
create index if not exists idx_production_plans_created_by on public.production_plans(created_by);
create index if not exists idx_production_plans_approved_by on public.production_plans(approved_by);
create index if not exists idx_production_plans_date on public.production_plans(business_id, plan_date desc);

create table if not exists public.production_batches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  plan_id uuid references public.production_plans(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  recipe_id uuid not null references public.recipes(id) on delete restrict,
  recipe_version_id uuid not null references public.recipe_versions(id) on delete restrict,
  product_id uuid references public.products(id) on delete set null,
  finished_item_id uuid references public.inventory_items(id) on delete set null,
  batch_number text not null,
  status text not null default 'planned' check (
    status in (
      'planned', 'approved', 'ingredients_reserved', 'in_progress',
      'quality_check', 'completed', 'rejected', 'cancelled'
    )
  ),
  scale_factor numeric(14,4) not null default 1 check (scale_factor > 0),
  planned_output_qty numeric(14,4) not null check (planned_output_qty > 0),
  actual_output_qty numeric(14,4) not null default 0 check (actual_output_qty >= 0),
  rejected_qty numeric(14,4) not null default 0 check (rejected_qty >= 0),
  planned_cost numeric(14,2) not null default 0,
  actual_cost numeric(14,2) not null default 0,
  actual_unit_cost numeric(14,4) not null default 0,
  cost_snapshot_id uuid references public.recipe_cost_snapshots(id) on delete set null,
  scheduled_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  assigned_to uuid references public.profiles(id) on delete set null,
  started_at timestamptz,
  completed_at timestamptz,
  notes text not null default '',
  idempotency_key text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, batch_number)
);

create unique index if not exists uq_production_batches_idempotency
  on public.production_batches(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_production_batches_business_id on public.production_batches(business_id);
create index if not exists idx_production_batches_location_id on public.production_batches(location_id);
create index if not exists idx_production_batches_plan_id on public.production_batches(plan_id);
create index if not exists idx_production_batches_order_id on public.production_batches(order_id);
create index if not exists idx_production_batches_recipe_id on public.production_batches(recipe_id);
create index if not exists idx_production_batches_version_id on public.production_batches(recipe_version_id);
create index if not exists idx_production_batches_product_id on public.production_batches(product_id);
create index if not exists idx_production_batches_finished_item_id on public.production_batches(finished_item_id);
create index if not exists idx_production_batches_cost_snapshot_id on public.production_batches(cost_snapshot_id);
create index if not exists idx_production_batches_assigned_to on public.production_batches(assigned_to);
create index if not exists idx_production_batches_created_by on public.production_batches(created_by);
create index if not exists idx_production_batches_scheduled_date on public.production_batches(business_id, scheduled_date desc);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'fk_recipe_cost_snapshots_batch'
  ) then
    alter table public.recipe_cost_snapshots
      add constraint fk_recipe_cost_snapshots_batch
      foreign key (production_batch_id) references public.production_batches(id) on delete set null;
  end if;
end $$;
create index if not exists idx_recipe_cost_snapshots_batch_id on public.recipe_cost_snapshots(production_batch_id);

create table if not exists public.production_consumption (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  production_batch_id uuid not null references public.production_batches(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  planned_qty numeric(14,4) not null default 0 check (planned_qty >= 0),
  actual_qty numeric(14,4) not null default 0 check (actual_qty >= 0),
  variance_qty numeric(14,4) generated always as (actual_qty - planned_qty) stored,
  unit_cost_snapshot numeric(14,4) not null default 0,
  total_cost numeric(14,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (production_batch_id, inventory_item_id)
);

create index if not exists idx_production_consumption_business_id on public.production_consumption(business_id);
create index if not exists idx_production_consumption_batch_id on public.production_consumption(production_batch_id);
create index if not exists idx_production_consumption_item_id on public.production_consumption(inventory_item_id);
create index if not exists idx_production_consumption_unit_id on public.production_consumption(unit_id);

create table if not exists public.production_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  production_batch_id uuid not null references public.production_batches(id) on delete cascade,
  title text not null,
  stage text not null default 'prep' check (
    stage in ('prep', 'mixing', 'baking', 'cooling', 'finishing', 'packaging', 'qc')
  ),
  assigned_to uuid references public.profiles(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'skipped')),
  sort_order int not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_production_tasks_business_id on public.production_tasks(business_id);
create index if not exists idx_production_tasks_batch_id on public.production_tasks(production_batch_id);
create index if not exists idx_production_tasks_assigned_to on public.production_tasks(assigned_to);

create table if not exists public.quality_checks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  production_batch_id uuid not null references public.production_batches(id) on delete cascade,
  checked_by uuid references public.profiles(id) on delete set null,
  check_status text not null check (check_status in ('pass', 'fail', 'conditional')),
  appearance_score int check (appearance_score between 1 and 5),
  taste_score int check (taste_score between 1 and 5),
  texture_score int check (texture_score between 1 and 5),
  weight_check_ok boolean not null default true,
  temp_check_ok boolean not null default true,
  notes text not null default '',
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quality_checks_business_id on public.quality_checks(business_id);
create index if not exists idx_quality_checks_batch_id on public.quality_checks(production_batch_id);
create index if not exists idx_quality_checks_checked_by on public.quality_checks(checked_by);

create table if not exists public.wastage_records (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  batch_id uuid references public.inventory_batches(id) on delete set null,
  production_batch_id uuid references public.production_batches(id) on delete set null,
  wastage_type text not null check (
    wastage_type in ('spoilage', 'expiry', 'burnt', 'damaged', 'quality_reject', 'handling_loss', 'other')
  ),
  quantity numeric(14,4) not null check (quantity > 0),
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  unit_cost numeric(14,4) not null default 0 check (unit_cost >= 0),
  estimated_loss numeric(14,2) not null default 0 check (estimated_loss >= 0),
  reason text not null check (length(trim(reason)) >= 3),
  stock_movement_id uuid references public.stock_movements(id) on delete set null,
  recorded_by uuid references public.profiles(id) on delete set null,
  idempotency_key text,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_wastage_records_idempotency
  on public.wastage_records(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_wastage_records_business_id on public.wastage_records(business_id);
create index if not exists idx_wastage_records_location_id on public.wastage_records(location_id);
create index if not exists idx_wastage_records_item_id on public.wastage_records(inventory_item_id);
create index if not exists idx_wastage_records_batch_id on public.wastage_records(batch_id);
create index if not exists idx_wastage_records_prod_batch_id on public.wastage_records(production_batch_id);
create index if not exists idx_wastage_records_unit_id on public.wastage_records(unit_id);
create index if not exists idx_wastage_records_movement_id on public.wastage_records(stock_movement_id);
create index if not exists idx_wastage_records_recorded_by on public.wastage_records(recorded_by);

-- ============================================================
-- D. TRIGGERS: updated_at & append-only immutability
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'inventory_categories', 'inventory_units', 'inventory_items', 'unit_conversions',
    'inventory_batches', 'stock_reservations', 'stock_counts', 'stock_count_items',
    'recipes', 'recipe_versions', 'recipe_ingredients',
    'production_plans', 'production_batches', 'production_consumption',
    'production_tasks', 'quality_checks'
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
  foreach tbl in array array[
    'stock_movements', 'recipe_cost_snapshots', 'recipe_cost_overrides'
  ] loop
    execute format('drop trigger if exists trg_%I_immutable on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_immutable before update or delete on public.%I for each row execute function private.prevent_append_only_mutation()',
      tbl, tbl
    );
  end loop;
end $$;
