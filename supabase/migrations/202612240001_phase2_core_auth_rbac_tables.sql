-- Phase 2 Migration 0001: Core Business, Auth, RBAC, Feature Flags, Idempotency & Audit Logs
-- Safe, idempotent DDL targeting Supabase PostgreSQL 17 (ap-south-1).

create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.prevent_audit_log_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_logs is strictly append-only and cannot be modified or deleted.';
end;
$$;

-- 1. Businesses (tenant boundary for future multi-outlet/franchise scale)
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  legal_name text not null,
  business_structure text not null default 'Sole Proprietorship',
  gstin text,
  fssai_number text,
  email text,
  phone text,
  address_line1 text,
  address_line2 text,
  city text not null default 'Faridabad',
  state text not null default 'Haryana',
  state_code text not null default '06' check (char_length(state_code) = 2),
  pincode text,
  country text not null default 'India',
  currency text not null default 'INR' check (char_length(currency) = 3),
  timezone text not null default 'Asia/Kolkata',
  financial_year_start_month smallint not null default 4 check (financial_year_start_month between 1 and 12),
  domain text default 'ganachly.in',
  erp_subdomain text default 'os.ganachly.in',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Locations (main bakery, outlets, central kitchen, warehouses, event stalls)
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  code text not null,
  name text not null,
  location_type text not null default 'bakery'
    check (location_type in ('bakery', 'outlet', 'central_kitchen', 'warehouse', 'event_stall', 'cafe')),
  address_line1 text,
  city text not null default 'Faridabad',
  state text not null default 'Haryana',
  state_code text not null default '06' check (char_length(state_code) = 2),
  pincode text,
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, code)
);
create index if not exists locations_business_id_idx on public.locations (business_id);

-- 3. Business Settings (1:1 configurable policies)
create table if not exists public.business_settings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses(id) on delete restrict,
  allow_negative_stock boolean not null default false,
  default_gst_state_code text not null default '06' check (char_length(default_gst_state_code) = 2),
  invoice_prefix text not null default 'GAN',
  order_prefix text not null default 'ORD',
  po_prefix text not null default 'PO',
  grn_prefix text not null default 'GRN',
  session_timeout_minutes integer not null default 480 check (session_timeout_minutes between 15 and 10080),
  require_mfa_for_admins boolean not null default false,
  settings_json jsonb not null default '{}'::jsonb,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Profiles (linked 1:1 with auth.users; authorization NEVER comes from user_metadata)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete restrict,
  default_location_id uuid references public.locations(id) on delete set null,
  email text not null,
  full_name text not null,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  last_login_at timestamptz,
  deactivated_at timestamptz,
  deactivated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, email)
);
create index if not exists profiles_business_id_idx on public.profiles (business_id);
create index if not exists profiles_default_location_id_idx on public.profiles (default_location_id);
create index if not exists profiles_deactivated_by_idx on public.profiles (deactivated_by);
create index if not exists profiles_lower_email_idx on public.profiles (business_id, lower(email));

-- Add FK on business_settings.updated_by now that profiles exists
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'business_settings_updated_by_fkey'
      and conrelid = 'public.business_settings'::regclass
  ) then
    alter table public.business_settings
      add constraint business_settings_updated_by_fkey
      foreign key (updated_by) references public.profiles(id) on delete set null;
  end if;
end $$;
create index if not exists business_settings_updated_by_idx on public.business_settings (updated_by);

-- 5. Roles (9 built-in system roles + custom owner-defined roles)
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  code text not null,
  name text not null,
  description text not null default '',
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, code)
);
create index if not exists roles_business_id_idx on public.roles (business_id);

-- 6. Permissions (global normalized catalog)
create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module text not null,
  action text not null,
  description text not null default '',
  is_sensitive boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists permissions_module_idx on public.permissions (module);

-- 7. Role <-> Permissions mapping
create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);
create index if not exists role_permissions_permission_id_idx on public.role_permissions (permission_id);
create index if not exists role_permissions_business_id_idx on public.role_permissions (business_id);

-- 8. User <-> Roles mapping
create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete restrict,
  business_id uuid not null references public.businesses(id) on delete restrict,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);
create index if not exists user_roles_role_id_idx on public.user_roles (role_id);
create index if not exists user_roles_business_id_idx on public.user_roles (business_id);
create index if not exists user_roles_assigned_by_idx on public.user_roles (assigned_by);

-- 9. Direct user permission overrides (explicit deny always wins)
create table if not exists public.user_permissions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete restrict,
  effect text not null check (effect in ('allow', 'deny')),
  reason text,
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, permission_id)
);
create index if not exists user_permissions_permission_id_idx on public.user_permissions (permission_id);
create index if not exists user_permissions_business_id_idx on public.user_permissions (business_id);
create index if not exists user_permissions_granted_by_idx on public.user_permissions (granted_by);

-- 10. Invitations (pre-authorized staff provisioning; no public signup)
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  email text not null,
  full_name text not null default '',
  role_id uuid not null references public.roles(id) on delete restrict,
  location_id uuid references public.locations(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired')),
  invited_by uuid references public.profiles(id) on delete set null,
  accepted_by uuid references public.profiles(id) on delete set null,
  accepted_at timestamptz,
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists invitations_pending_email_uidx
  on public.invitations (business_id, lower(email))
  where status = 'pending';
create index if not exists invitations_business_id_idx on public.invitations (business_id);
create index if not exists invitations_role_id_idx on public.invitations (role_id);
create index if not exists invitations_location_id_idx on public.invitations (location_id);
create index if not exists invitations_invited_by_idx on public.invitations (invited_by);
create index if not exists invitations_accepted_by_idx on public.invitations (accepted_by);

-- 11. Feature Flags (module-level safe degradation toggles)
create table if not exists public.feature_flags (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  flag_key text not null,
  is_enabled boolean not null default true,
  description text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, flag_key)
);
create index if not exists feature_flags_business_id_idx on public.feature_flags (business_id);
create index if not exists feature_flags_updated_by_idx on public.feature_flags (updated_by);

-- 12. Idempotency Keys (prevent duplicate payments, POS sales & stock movements)
create table if not exists public.idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  idempotency_key text not null,
  operation text not null,
  actor_user_id uuid references public.profiles(id) on delete set null,
  request_hash text,
  response_status integer,
  response_body jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  unique (business_id, idempotency_key)
);
create index if not exists idempotency_keys_actor_user_id_idx on public.idempotency_keys (actor_user_id);
create index if not exists idempotency_keys_expires_at_idx on public.idempotency_keys (expires_at);

-- 13. Audit Logs (strictly append-only immutable trail)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  actor_user_id uuid references public.profiles(id) on delete set null,
  actor_email text,
  module text not null,
  action text not null,
  entity_type text,
  entity_id text,
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  request_id text,
  ip_address text,
  user_agent text,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_business_created_idx on public.audit_logs (business_id, created_at desc);
create index if not exists audit_logs_actor_user_id_idx on public.audit_logs (actor_user_id);
create index if not exists audit_logs_module_action_idx on public.audit_logs (business_id, module, action);
create index if not exists audit_logs_severity_idx on public.audit_logs (business_id, severity);

-- Updated-at triggers on mutable tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'businesses',
    'locations',
    'business_settings',
    'profiles',
    'roles',
    'user_permissions',
    'invitations',
    'feature_flags'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function private.set_updated_at()',
      tbl, tbl
    );
  end loop;
end $$;

-- Enforce immutability on audit_logs
drop trigger if exists trg_audit_logs_immutable on public.audit_logs;
create trigger trg_audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function private.prevent_audit_log_mutation();
