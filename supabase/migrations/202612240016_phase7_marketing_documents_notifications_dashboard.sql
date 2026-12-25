-- Phase 7 Migration 0016: Marketing, Private Documents, Notifications, Dashboard Preferences & AI Query Logs
-- 8 relational tables with explicit FK indexes, NUMERIC precision, append-only triggers, and private storage bucket.

-- ============================================================
-- 1. MARKETING TABLES (3)
-- ============================================================

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  campaign_code text not null,
  name text not null,
  campaign_type text not null default 'seasonal' check (
    campaign_type in ('seasonal', 'discount', 'referral', 'loyalty', 'event', 'social', 'whatsapp', 'email', 'other')
  ),
  channel text not null default 'internal' check (
    channel in ('internal', 'whatsapp', 'instagram', 'email', 'sms', 'offline', 'other')
  ),
  status text not null default 'draft' check (
    status in ('draft', 'scheduled', 'active', 'paused', 'completed', 'cancelled')
  ),
  start_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  end_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  budget_amount numeric(14,2) not null default 0 check (budget_amount >= 0),
  actual_spend numeric(14,2) not null default 0 check (actual_spend >= 0),
  target_segment text not null default '',
  delivery_confirmed boolean not null default false,
  notes text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, campaign_code)
);

create index if not exists idx_campaigns_business_id on public.campaigns(business_id);
create index if not exists idx_campaigns_created_by on public.campaigns(created_by);
create index if not exists idx_campaigns_dates on public.campaigns(business_id, start_date desc);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  code text not null,
  description text not null default '',
  discount_type text not null default 'percentage' check (discount_type in ('percentage', 'flat')),
  discount_value numeric(14,2) not null check (discount_value > 0),
  min_order_amount numeric(14,2) not null default 0 check (min_order_amount >= 0),
  max_discount_amount numeric(14,2) check (max_discount_amount is null or max_discount_amount >= 0),
  usage_limit int check (usage_limit is null or usage_limit > 0),
  per_customer_limit int not null default 1 check (per_customer_limit > 0),
  times_used int not null default 0 check (times_used >= 0),
  valid_from date,
  valid_until date,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, code)
);

create index if not exists idx_coupons_business_id on public.coupons(business_id);
create index if not exists idx_coupons_campaign_id on public.coupons(campaign_id);
create index if not exists idx_coupons_created_by on public.coupons(created_by);

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  coupon_id uuid not null references public.coupons(id) on delete restrict,
  campaign_id uuid references public.campaigns(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  discount_applied numeric(14,2) not null check (discount_applied >= 0),
  order_amount numeric(14,2) not null default 0 check (order_amount >= 0),
  redeemed_by uuid references public.profiles(id) on delete set null,
  redeemed_at timestamptz not null default now()
);

create index if not exists idx_coupon_redemptions_business_id on public.coupon_redemptions(business_id);
create index if not exists idx_coupon_redemptions_coupon_id on public.coupon_redemptions(coupon_id);
create index if not exists idx_coupon_redemptions_campaign_id on public.coupon_redemptions(campaign_id);
create index if not exists idx_coupon_redemptions_order_id on public.coupon_redemptions(order_id);
create index if not exists idx_coupon_redemptions_customer_id on public.coupon_redemptions(customer_id);
create index if not exists idx_coupon_redemptions_redeemed_by on public.coupon_redemptions(redeemed_by);

-- ============================================================
-- 2. PRIVATE DOCUMENTS TABLE (1)
-- ============================================================

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  document_category text not null default 'other' check (
    document_category in (
      'sales_invoice', 'purchase_invoice', 'gst', 'supplier', 'fssai',
      'business_registration', 'equipment_warranty', 'employee', 'event', 'other'
    )
  ),
  title text not null,
  description text not null default '',
  storage_bucket text not null default 'ganachly-private-docs',
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 15728640),
  entity_type text,
  entity_id uuid,
  is_restricted boolean not null default false,
  expiry_date date,
  uploaded_by uuid references public.profiles(id) on delete set null,
  archived_at timestamptz,
  archived_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_documents_business_id on public.documents(business_id);
create index if not exists idx_documents_uploaded_by on public.documents(uploaded_by);
create index if not exists idx_documents_archived_by on public.documents(archived_by);
create index if not exists idx_documents_category on public.documents(business_id, document_category);

-- ============================================================
-- 3. NOTIFICATIONS TABLES (2)
-- ============================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  recipient_user_id uuid references public.profiles(id) on delete cascade,
  required_permission text not null default 'notifications.view',
  category text not null default 'system' check (
    category in ('order', 'payment', 'inventory', 'expiry', 'production', 'purchase', 'maintenance', 'employee', 'system')
  ),
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  title text not null,
  message text not null,
  action_href text not null default '',
  entity_type text,
  entity_id uuid,
  dedup_key text,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_notifications_dedup
  on public.notifications(
    business_id,
    coalesce(recipient_user_id, '00000000-0000-0000-0000-000000000000'::uuid),
    dedup_key
  )
  where dedup_key is not null;
create index if not exists idx_notifications_business_id on public.notifications(business_id);
create index if not exists idx_notifications_recipient on public.notifications(recipient_user_id);
create index if not exists idx_notifications_unread on public.notifications(business_id, is_read, created_at desc);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  in_app_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (business_id, user_id, category)
);

create index if not exists idx_notif_prefs_business_id on public.notification_preferences(business_id);
create index if not exists idx_notif_prefs_user_id on public.notification_preferences(user_id);

-- ============================================================
-- 4. DASHBOARD PREFERENCES TABLE (1)
-- ============================================================

create table if not exists public.dashboard_preferences (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  hidden_widgets text[] not null default '{}',
  default_range text not null default 'this_month',
  updated_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create index if not exists idx_dashboard_prefs_business_id on public.dashboard_preferences(business_id);
create index if not exists idx_dashboard_prefs_user_id on public.dashboard_preferences(user_id);

-- ============================================================
-- 5. AI QUERY LOGS TABLE (1, append-only)
-- ============================================================

create table if not exists public.ai_query_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  prompt text not null,
  model_used text not null,
  date_range_label text not null default '',
  data_domains text[] not null default '{}',
  status text not null check (status in ('answered', 'unconfigured', 'error', 'blocked')),
  latency_ms int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_query_logs_business_id on public.ai_query_logs(business_id);
create index if not exists idx_ai_query_logs_user_id on public.ai_query_logs(user_id);
create index if not exists idx_ai_query_logs_created_at on public.ai_query_logs(business_id, created_at desc);

-- ============================================================
-- 6. TRIGGERS: updated_at & append-only immutability
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'campaigns', 'coupons', 'documents', 'notification_preferences', 'dashboard_preferences'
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
  foreach tbl in array array['coupon_redemptions', 'ai_query_logs'] loop
    execute format('drop trigger if exists trg_%I_immutable on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_immutable before update or delete on public.%I for each row execute function private.prevent_append_only_mutation()',
      tbl, tbl
    );
  end loop;
end $$;

-- ============================================================
-- 7. PRIVATE SUPABASE STORAGE BUCKET
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ganachly-private-docs',
  'ganachly-private-docs',
  false,
  15728640,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 15728640,
  allowed_mime_types = excluded.allowed_mime_types;
