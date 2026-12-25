-- Phase 6 Migration 0014: Events & Stalls, Employees & Restricted Payroll, Assets & Equipment
-- 14 relational tables with explicit FK indexes, NUMERIC precision, and append-only triggers.

-- ============================================================
-- A. EVENTS & STALLS TABLES (5)
-- ============================================================

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  event_code text not null,
  name text not null,
  venue text not null default '',
  stall_number text not null default '',
  start_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  end_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  status text not null default 'planned' check (
    status in ('planned', 'active', 'settling', 'settled', 'cancelled')
  ),
  budget_amount numeric(14,2) not null default 0 check (budget_amount >= 0),
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, event_code)
);

create index if not exists idx_events_business_id on public.events(business_id);
create index if not exists idx_events_location_id on public.events(location_id);
create index if not exists idx_events_created_by on public.events(created_by);
create index if not exists idx_events_dates on public.events(business_id, start_date desc);

create table if not exists public.event_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  expense_type text not null default 'misc' check (
    expense_type in ('rent', 'transport', 'staff', 'electricity', 'setup', 'packaging', 'marketing', 'misc')
  ),
  expense_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  vendor_name text not null default '',
  amount numeric(14,2) not null check (amount > 0),
  payment_method text not null default 'upi' check (
    payment_method in ('cash', 'upi', 'bank_transfer', 'card', 'cheque', 'other')
  ),
  description text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_event_expenses_business_id on public.event_expenses(business_id);
create index if not exists idx_event_expenses_event_id on public.event_expenses(event_id);
create index if not exists idx_event_expenses_created_by on public.event_expenses(created_by);

create table if not exists public.event_stock_transfers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id) on delete restrict,
  unit_id uuid not null references public.inventory_units(id) on delete restrict,
  transferred_qty numeric(14,4) not null check (transferred_qty > 0),
  sold_qty numeric(14,4) not null default 0 check (sold_qty >= 0),
  returned_qty numeric(14,4) not null default 0 check (returned_qty >= 0),
  wasted_qty numeric(14,4) not null default 0 check (wasted_qty >= 0),
  closing_qty numeric(14,4) generated always as (greatest(transferred_qty - sold_qty - returned_qty - wasted_qty, 0)) stored,
  unit_cost_snapshot numeric(14,4) not null default 0 check (unit_cost_snapshot >= 0),
  selling_price_snapshot numeric(14,2) not null default 0 check (selling_price_snapshot >= 0),
  transfer_movement_id uuid references public.stock_movements(id) on delete set null,
  return_movement_id uuid references public.stock_movements(id) on delete set null,
  idempotency_key text,
  transferred_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_event_stock_transfers_idem
  on public.event_stock_transfers(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_event_transfers_business_id on public.event_stock_transfers(business_id);
create index if not exists idx_event_transfers_event_id on public.event_stock_transfers(event_id);
create index if not exists idx_event_transfers_item_id on public.event_stock_transfers(inventory_item_id);
create index if not exists idx_event_transfers_unit_id on public.event_stock_transfers(unit_id);
create index if not exists idx_event_transfers_transfer_mov_id on public.event_stock_transfers(transfer_movement_id);
create index if not exists idx_event_transfers_return_mov_id on public.event_stock_transfers(return_movement_id);
create index if not exists idx_event_transfers_by on public.event_stock_transfers(transferred_by);

create table if not exists public.event_sales (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  sale_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  inventory_item_id uuid references public.inventory_items(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  item_label text not null,
  quantity numeric(14,4) not null check (quantity > 0),
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  payment_method text not null default 'upi' check (payment_method in ('cash', 'upi', 'card', 'other')),
  reference_number text not null default '',
  notes text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_event_sales_idem
  on public.event_sales(business_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_event_sales_business_id on public.event_sales(business_id);
create index if not exists idx_event_sales_event_id on public.event_sales(event_id);
create index if not exists idx_event_sales_item_id on public.event_sales(inventory_item_id);
create index if not exists idx_event_sales_product_id on public.event_sales(product_id);
create index if not exists idx_event_sales_recorded_by on public.event_sales(recorded_by);

create table if not exists public.event_settlements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  event_id uuid not null unique references public.events(id) on delete restrict,
  settled_at timestamptz not null default now(),
  settled_by uuid references public.profiles(id) on delete set null,
  total_transferred_qty numeric(14,4) not null default 0,
  total_sold_qty numeric(14,4) not null default 0,
  total_returned_qty numeric(14,4) not null default 0,
  total_wasted_qty numeric(14,4) not null default 0,
  wastage_percent numeric(6,2) not null default 0,
  cash_sales numeric(14,2) not null default 0,
  upi_sales numeric(14,2) not null default 0,
  other_sales numeric(14,2) not null default 0,
  total_revenue numeric(14,2) not null default 0,
  total_cogs numeric(14,2) not null default 0,
  wastage_loss numeric(14,2) not null default 0,
  total_expenses numeric(14,2) not null default 0,
  gross_profit numeric(14,2) not null default 0,
  net_profit numeric(14,2) not null default 0,
  actual_cash_counted numeric(14,2) not null default 0,
  actual_upi_received numeric(14,2) not null default 0,
  payment_variance numeric(14,2) not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_event_settlements_business_id on public.event_settlements(business_id);
create index if not exists idx_event_settlements_event_id on public.event_settlements(event_id);
create index if not exists idx_event_settlements_settled_by on public.event_settlements(settled_by);

-- ============================================================
-- B. EMPLOYEES & RESTRICTED PAYROLL TABLES (6)
-- Note: Zero salary fields on public.employees!
-- ============================================================

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  default_location_id uuid references public.locations(id) on delete set null,
  profile_id uuid references public.profiles(id) on delete set null,
  employee_code text not null,
  full_name text not null,
  role_title text not null default 'Staff',
  phone text not null default '',
  email text not null default '',
  emergency_contact text not null default '',
  joining_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  employment_type text not null default 'full_time' check (
    employment_type in ('full_time', 'part_time', 'contract', 'event_casual')
  ),
  employment_status text not null default 'active' check (
    employment_status in ('active', 'on_leave', 'resigned', 'terminated')
  ),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, employee_code)
);

create index if not exists idx_employees_business_id on public.employees(business_id);
create index if not exists idx_employees_location_id on public.employees(default_location_id);
create index if not exists idx_employees_profile_id on public.employees(profile_id);

-- Restricted table: gated strictly by employees.payroll_view
create table if not exists public.employee_compensation (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  employee_id uuid not null unique references public.employees(id) on delete cascade,
  pay_basis text not null default 'monthly' check (pay_basis in ('monthly', 'daily', 'hourly')),
  base_salary numeric(14,2) not null default 0 check (base_salary >= 0),
  hra_allowance numeric(14,2) not null default 0 check (hra_allowance >= 0),
  other_allowances numeric(14,2) not null default 0 check (other_allowances >= 0),
  default_deductions numeric(14,2) not null default 0 check (default_deductions >= 0),
  bank_name text not null default '',
  bank_account_masked text not null default '',
  ifsc_code text not null default '',
  effective_from date not null default ((now() at time zone 'Asia/Kolkata')::date),
  notes text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emp_comp_business_id on public.employee_compensation(business_id);
create index if not exists idx_emp_comp_employee_id on public.employee_compensation(employee_id);
create index if not exists idx_emp_comp_updated_by on public.employee_compensation(updated_by);

create table if not exists public.employee_attendance (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('present', 'absent', 'half_day', 'leave', 'holiday', 'off')),
  check_in_time text not null default '',
  check_out_time text not null default '',
  hours_worked numeric(5,2) not null default 0 check (hours_worked >= 0),
  notes text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, employee_id, attendance_date)
);

create index if not exists idx_emp_att_business_id on public.employee_attendance(business_id);
create index if not exists idx_emp_att_employee_id on public.employee_attendance(employee_id);
create index if not exists idx_emp_att_recorded_by on public.employee_attendance(recorded_by);
create index if not exists idx_emp_att_date on public.employee_attendance(business_id, attendance_date desc);

create table if not exists public.employee_shifts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  shift_date date not null,
  shift_name text not null default 'Morning',
  start_time text not null default '09:00',
  end_time text not null default '18:00',
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'missed', 'cancelled')),
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emp_shifts_business_id on public.employee_shifts(business_id);
create index if not exists idx_emp_shifts_employee_id on public.employee_shifts(employee_id);
create index if not exists idx_emp_shifts_location_id on public.employee_shifts(location_id);
create index if not exists idx_emp_shifts_created_by on public.employee_shifts(created_by);

create table if not exists public.employee_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  title text not null,
  description text not null default '',
  due_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  assigned_by uuid references public.profiles(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emp_tasks_business_id on public.employee_tasks(business_id);
create index if not exists idx_emp_tasks_employee_id on public.employee_tasks(employee_id);
create index if not exists idx_emp_tasks_assigned_by on public.employee_tasks(assigned_by);

-- Restricted table: gated strictly by employees.payroll_view
create table if not exists public.salary_records (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete restrict,
  period_month int not null check (period_month between 1 and 12),
  period_year int not null check (period_year between 2020 and 2100),
  days_worked numeric(5,2) not null default 0 check (days_worked >= 0),
  gross_salary numeric(14,2) not null default 0 check (gross_salary >= 0),
  overtime_bonus numeric(14,2) not null default 0 check (overtime_bonus >= 0),
  advances_deducted numeric(14,2) not null default 0 check (advances_deducted >= 0),
  other_deductions numeric(14,2) not null default 0 check (other_deductions >= 0),
  net_payable numeric(14,2) generated always as (greatest(gross_salary + overtime_bonus - advances_deducted - other_deductions, 0)) stored,
  payment_status text not null default 'draft' check (payment_status in ('draft', 'approved', 'paid')),
  payment_date date,
  payment_method text not null default 'bank_transfer',
  reference_number text not null default '',
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, employee_id, period_year, period_month)
);

create index if not exists idx_salary_records_business_id on public.salary_records(business_id);
create index if not exists idx_salary_records_employee_id on public.salary_records(employee_id);
create index if not exists idx_salary_records_journal_id on public.salary_records(journal_entry_id);
create index if not exists idx_salary_records_created_by on public.salary_records(created_by);

-- ============================================================
-- C. ASSETS & EQUIPMENT TABLES (3)
-- ============================================================

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete restrict,
  asset_code text not null,
  name text not null,
  asset_category text not null default 'kitchen_equipment' check (
    asset_category in (
      'oven', 'mixer', 'refrigeration', 'display', 'furniture',
      'pos_hardware', 'vehicle', 'kitchen_equipment', 'other'
    )
  ),
  brand_model text not null default '',
  serial_number text not null default '',
  purchase_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  purchase_price numeric(14,2) not null default 0 check (purchase_price >= 0),
  supplier_id uuid references public.suppliers(id) on delete set null,
  supplier_invoice_id uuid references public.supplier_invoices(id) on delete set null,
  warranty_expiry_date date,
  condition text not null default 'good' check (condition in ('excellent', 'good', 'fair', 'needs_repair', 'disposed')),
  status text not null default 'active' check (status in ('active', 'under_maintenance', 'retired', 'disposed')),
  depreciation_method text not null default 'straight_line' check (depreciation_method in ('straight_line', 'wdv', 'none')),
  useful_life_months int not null default 60 check (useful_life_months > 0),
  salvage_value numeric(14,2) not null default 0 check (salvage_value >= 0),
  annual_depreciation_rate numeric(5,2) not null default 15 check (annual_depreciation_rate >= 0 and annual_depreciation_rate <= 100),
  accumulated_depreciation numeric(14,2) not null default 0 check (accumulated_depreciation >= 0),
  current_book_value numeric(14,2) generated always as (greatest(purchase_price - accumulated_depreciation, 0)) stored,
  maintenance_interval_days int,
  next_maintenance_date date,
  disposal_date date,
  disposal_proceeds numeric(14,2),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, asset_code)
);

create index if not exists idx_assets_business_id on public.assets(business_id);
create index if not exists idx_assets_location_id on public.assets(location_id);
create index if not exists idx_assets_supplier_id on public.assets(supplier_id);
create index if not exists idx_assets_invoice_id on public.assets(supplier_invoice_id);

create table if not exists public.asset_maintenance (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete cascade,
  maintenance_type text not null default 'preventive' check (
    maintenance_type in ('preventive', 'repair', 'calibration', 'cleaning', 'warranty_service')
  ),
  scheduled_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  completed_date date,
  vendor_name text not null default '',
  technician_name text not null default '',
  cost numeric(14,2) not null default 0 check (cost >= 0),
  status text not null default 'scheduled' check (status in ('scheduled', 'in_progress', 'completed', 'cancelled')),
  next_due_date date,
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_asset_maint_business_id on public.asset_maintenance(business_id);
create index if not exists idx_asset_maint_asset_id on public.asset_maintenance(asset_id);
create index if not exists idx_asset_maint_created_by on public.asset_maintenance(created_by);

create table if not exists public.asset_depreciation_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete restrict,
  period_year int not null check (period_year between 2020 and 2100),
  period_month int not null check (period_month between 1 and 12),
  financial_year text not null,
  method text not null check (method in ('straight_line', 'wdv')),
  opening_book_value numeric(14,2) not null default 0,
  depreciation_amount numeric(14,2) not null default 0 check (depreciation_amount >= 0),
  closing_book_value numeric(14,2) not null default 0 check (closing_book_value >= 0),
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  posted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (business_id, asset_id, period_year, period_month)
);

create index if not exists idx_asset_dep_business_id on public.asset_depreciation_entries(business_id);
create index if not exists idx_asset_dep_asset_id on public.asset_depreciation_entries(asset_id);
create index if not exists idx_asset_dep_journal_id on public.asset_depreciation_entries(journal_entry_id);
create index if not exists idx_asset_dep_posted_by on public.asset_depreciation_entries(posted_by);

-- ============================================================
-- D. TRIGGERS: updated_at & append-only immutability
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'events', 'event_expenses', 'event_stock_transfers', 'event_sales',
    'employees', 'employee_compensation', 'employee_attendance',
    'employee_shifts', 'employee_tasks', 'salary_records',
    'assets', 'asset_maintenance'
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
  foreach tbl in array array['event_settlements', 'asset_depreciation_entries'] loop
    execute format('drop trigger if exists trg_%I_immutable on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_immutable before update or delete on public.%I for each row execute function private.prevent_append_only_mutation()',
      tbl, tbl
    );
  end loop;
end $$;
