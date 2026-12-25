-- Phase 7 Migration 0017: RLS Policies, Private Storage Object Policies & Atomic Coupon RPC

revoke all on
  public.campaigns, public.coupons, public.coupon_redemptions,
  public.documents, public.notifications, public.notification_preferences,
  public.dashboard_preferences, public.ai_query_logs
  from anon;

grant select, insert, update, delete on
  public.campaigns, public.coupons, public.coupon_redemptions,
  public.documents, public.notifications, public.notification_preferences,
  public.dashboard_preferences, public.ai_query_logs
  to authenticated;

alter table public.campaigns enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.documents enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.dashboard_preferences enable row level security;
alter table public.ai_query_logs enable row level security;

-- ============================================================
-- A. MARKETING RLS
-- ============================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array['campaigns', 'coupons'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''marketing.view'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''marketing.manage'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''marketing.manage''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''marketing.manage'')))',
      tbl, tbl
    );
  end loop;
end $$;

drop policy if exists coupon_redemptions_select on public.coupon_redemptions;
create policy coupon_redemptions_select on public.coupon_redemptions
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('marketing.view')));

drop policy if exists coupon_redemptions_insert on public.coupon_redemptions;
create policy coupon_redemptions_insert on public.coupon_redemptions
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('marketing.manage'))
      or (select private.has_permission('orders.create'))
      or (select private.has_permission('pos.sell'))
    )
  );

-- ============================================================
-- B. DOCUMENTS RLS (restricted employee docs gated by employees.payroll_view)
-- ============================================================

drop policy if exists documents_select on public.documents;
create policy documents_select on public.documents
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (select private.has_permission('documents.view'))
    and (
      (document_category <> 'employee' and is_restricted = false)
      or (select private.has_permission('employees.payroll_view'))
    )
  );

drop policy if exists documents_insert on public.documents;
create policy documents_insert on public.documents
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (select private.has_permission('documents.upload'))
  );

drop policy if exists documents_update on public.documents;
create policy documents_update on public.documents
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('documents.upload'))
      or (select private.has_permission('documents.delete'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('documents.upload'))
      or (select private.has_permission('documents.delete'))
    )
  );

-- ============================================================
-- C. NOTIFICATIONS & PREFERENCES RLS
-- ============================================================

drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (select private.has_permission('notifications.view'))
    and (recipient_user_id is null or recipient_user_id = (select auth.uid()))
    and (required_permission = 'notifications.view' or (select private.has_permission(required_permission)))
  );

drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (select private.has_permission('notifications.view'))
  );

drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (select private.has_permission('notifications.view'))
    and (recipient_user_id is null or recipient_user_id = (select auth.uid()))
    and (required_permission = 'notifications.view' or (select private.has_permission(required_permission)))
  )
  with check (
    business_id = (select private.current_business_id())
    and (select private.has_permission('notifications.view'))
  );

do $$
declare
  tbl text;
begin
  foreach tbl in array array['notification_preferences', 'dashboard_preferences'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and user_id = (select auth.uid()))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and user_id = (select auth.uid()))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and user_id = (select auth.uid())) with check (business_id = (select private.current_business_id()) and user_id = (select auth.uid()))',
      tbl, tbl
    );
  end loop;
end $$;

-- ============================================================
-- D. AI QUERY LOGS RLS (append-only)
-- ============================================================

drop policy if exists ai_query_logs_select on public.ai_query_logs;
create policy ai_query_logs_select on public.ai_query_logs
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      user_id = (select auth.uid())
      or (select private.has_permission('audit_logs.view'))
    )
  );

drop policy if exists ai_query_logs_insert on public.ai_query_logs;
create policy ai_query_logs_insert on public.ai_query_logs
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and user_id = (select auth.uid())
    and (select private.has_permission('ai_assistant.query'))
  );

-- ============================================================
-- E. PRIVATE STORAGE BUCKET ACCESS MODEL (ganachly-private-docs)
-- ============================================================
-- storage.objects is owned by supabase_storage_admin with 0 permissive policies.
-- Keeping zero direct client policies enforces deny-all-direct access:
-- all uploads and 120s signed URLs are mediated exclusively by Next.js server
-- Route Handlers after RBAC + public.documents RLS verification.

-- ============================================================
-- F. ATOMIC SECURITY INVOKER RPC: public.rpc_redeem_coupon
-- ============================================================

create or replace function public.rpc_redeem_coupon(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_code text := upper(trim(coalesce(p_payload ->> 'code', '')));
  v_order_amount numeric(14,2) := round(coalesce((p_payload ->> 'order_amount')::numeric, 0), 2);
  v_order_id uuid := nullif(trim(coalesce(p_payload ->> 'order_id', '')), '')::uuid;
  v_customer_id uuid := nullif(trim(coalesce(p_payload ->> 'customer_id', '')), '')::uuid;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_coupon_id uuid;
  v_campaign_id uuid;
  v_discount_type text;
  v_discount_value numeric(14,2);
  v_min_order numeric(14,2);
  v_max_discount numeric(14,2);
  v_usage_limit int;
  v_per_cust_limit int;
  v_times_used int;
  v_valid_from date;
  v_valid_until date;
  v_is_active boolean;
  v_cust_used int := 0;
  v_discount_applied numeric(14,2) := 0;
  v_redemption_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (
    (select private.has_permission('marketing.manage'))
    or (select private.has_permission('orders.create'))
    or (select private.has_permission('pos.sell'))
  ) then
    raise exception 'Insufficient permission to redeem coupons.';
  end if;
  if v_code = '' then
    raise exception 'Coupon code is required.';
  end if;
  if v_order_amount < 0 then
    raise exception 'Order amount cannot be negative.';
  end if;

  select
    id, campaign_id, discount_type, discount_value, min_order_amount,
    max_discount_amount, usage_limit, per_customer_limit, times_used,
    valid_from, valid_until, is_active
  into
    v_coupon_id, v_campaign_id, v_discount_type, v_discount_value, v_min_order,
    v_max_discount, v_usage_limit, v_per_cust_limit, v_times_used,
    v_valid_from, v_valid_until, v_is_active
  from public.coupons
  where business_id = v_business_id and upper(code) = v_code
  for update;

  if v_coupon_id is null then
    raise exception 'Coupon % not found.', v_code;
  end if;
  if not v_is_active then
    raise exception 'Coupon % is inactive.', v_code;
  end if;
  if v_valid_from is not null and v_today < v_valid_from then
    raise exception 'Coupon % is not valid yet.', v_code;
  end if;
  if v_valid_until is not null and v_today > v_valid_until then
    raise exception 'Coupon % has expired.', v_code;
  end if;
  if v_order_amount < v_min_order then
    raise exception 'Order amount must be at least % to use coupon %.', v_min_order, v_code;
  end if;
  if v_usage_limit is not null and v_times_used >= v_usage_limit then
    raise exception 'Coupon % usage limit (%) reached.', v_code, v_usage_limit;
  end if;

  if v_customer_id is not null then
    select count(*) into v_cust_used
    from public.coupon_redemptions
    where business_id = v_business_id
      and coupon_id = v_coupon_id
      and customer_id = v_customer_id;

    if v_cust_used >= v_per_cust_limit then
      raise exception 'Customer redemption limit (%) reached for coupon %.', v_per_cust_limit, v_code;
    end if;
  end if;

  if v_discount_type = 'percentage' then
    v_discount_applied := round(v_order_amount * (v_discount_value / 100.0), 2);
    if v_max_discount is not null then
      v_discount_applied := least(v_discount_applied, v_max_discount);
    end if;
  else
    v_discount_applied := v_discount_value;
  end if;

  v_discount_applied := least(v_discount_applied, v_order_amount);

  update public.coupons
  set times_used = times_used + 1,
      updated_at = now()
  where id = v_coupon_id;

  insert into public.coupon_redemptions (
    business_id, coupon_id, campaign_id, order_id, customer_id,
    discount_applied, order_amount, redeemed_by
  )
  values (
    v_business_id, v_coupon_id, v_campaign_id, v_order_id, v_customer_id,
    v_discount_applied, v_order_amount, v_uid
  )
  returning id into v_redemption_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'marketing', 'redeem_coupon', 'coupon_redemption', v_redemption_id, 'info',
    jsonb_build_object(
      'code', v_code,
      'order_amount', v_order_amount,
      'discount_applied', v_discount_applied,
      'times_used', v_times_used + 1
    )
  );

  return jsonb_build_object(
    'redemption_id', v_redemption_id,
    'coupon_id', v_coupon_id,
    'discount_applied', v_discount_applied,
    'times_used', v_times_used + 1
  );
end;
$$;

revoke all on function public.rpc_redeem_coupon(jsonb) from public, anon;
grant execute on function public.rpc_redeem_coupon(jsonb) to authenticated;
