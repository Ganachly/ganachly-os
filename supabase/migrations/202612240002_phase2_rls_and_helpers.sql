-- Phase 2 Migration 0002: Private RBAC Helpers, Auth Provisioning Trigger & Strict RLS Policies
-- All SECURITY DEFINER helpers live in `private` schema with `SET search_path = ''` and explicit auth.uid() checks.

-- 1. Helper: current active user's business_id
create or replace function private.current_business_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.business_id
  from public.profiles p
  where p.id = (select auth.uid())
    and p.is_active = true
  limit 1;
$$;

-- 2. Helper: is the calling user authenticated and active?
create or replace function private.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active = true
  );
$$;

-- 3. Helper: does the calling active user hold the Owner / Super Admin role?
create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.id and ur.business_id = p.business_id
    join public.roles r on r.id = ur.role_id and r.business_id = p.business_id
    where p.id = (select auth.uid())
      and p.is_active = true
      and r.is_active = true
      and r.code = 'owner'
  );
$$;

-- 4. Helper: permission evaluator (active -> explicit deny -> owner -> explicit allow -> role permission)
create or replace function private.has_permission(perm_code text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_business_id uuid;
begin
  v_uid := (select auth.uid());
  if v_uid is null or perm_code is null or perm_code = '' then
    return false;
  end if;

  select p.business_id into v_business_id
  from public.profiles p
  where p.id = v_uid
    and p.is_active = true
  limit 1;

  if v_business_id is null then
    return false;
  end if;

  -- Explicit DENY overrides every role and allow grant
  if exists (
    select 1
    from public.user_permissions up
    join public.permissions perm on perm.id = up.permission_id
    where up.user_id = v_uid
      and up.business_id = v_business_id
      and perm.code = perm_code
      and up.effect = 'deny'
  ) then
    return false;
  end if;

  -- Owner / Super Admin has full business access
  if exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id and r.business_id = v_business_id
    where ur.user_id = v_uid
      and ur.business_id = v_business_id
      and r.is_active = true
      and r.code = 'owner'
  ) then
    return true;
  end if;

  -- Explicit ALLOW override
  if exists (
    select 1
    from public.user_permissions up
    join public.permissions perm on perm.id = up.permission_id
    where up.user_id = v_uid
      and up.business_id = v_business_id
      and perm.code = perm_code
      and up.effect = 'allow'
  ) then
    return true;
  end if;

  -- Granted via active assigned roles
  return exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id and r.business_id = v_business_id
    join public.role_permissions rp on rp.role_id = r.id and rp.business_id = v_business_id
    join public.permissions perm on perm.id = rp.permission_id
    where ur.user_id = v_uid
      and ur.business_id = v_business_id
      and r.is_active = true
      and perm.code = perm_code
  );
end;
$$;

-- 5. Guard trigger: prevent self-escalation on profiles & prevent self-deactivation
create or replace function private.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_can_manage boolean;
begin
  -- Allow server/service_role/postgres administrative maintenance when no auth.uid() is bound
  v_uid := (select auth.uid());
  if v_uid is null then
    return new;
  end if;

  v_can_manage := private.has_permission('users.manage');

  -- Never allow reassigning business_id or email ownership through normal updates
  if new.business_id is distinct from old.business_id then
    raise exception 'Changing business_id on a profile is not permitted.';
  end if;

  if not v_can_manage then
    if new.is_active is distinct from old.is_active
      or new.deactivated_at is distinct from old.deactivated_at
      or new.deactivated_by is distinct from old.deactivated_by
      or new.email is distinct from old.email
    then
      raise exception 'Insufficient permissions to modify protected profile fields.';
    end if;
  end if;

  -- Prevent deactivating yourself
  if new.id = v_uid and new.is_active = false and old.is_active = true then
    raise exception 'You cannot deactivate your own account.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_guard_update on public.profiles;
create trigger trg_profiles_guard_update
  before update on public.profiles
  for each row execute function private.guard_profile_update();

-- 6. Auth user provisioning trigger: binds new auth.users strictly to pending invitations
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv record;
  v_full_name text;
begin
  select i.*
  into v_inv
  from public.invitations i
  where lower(i.email) = lower(new.email)
    and i.status = 'pending'
    and i.expires_at > now()
  order by i.created_at desc
  limit 1;

  -- Fail closed for uninvited accounts: no profile row = zero ERP access
  if v_inv.id is null then
    return new;
  end if;

  v_full_name := coalesce(
    nullif(trim(v_inv.full_name), ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (
    id,
    business_id,
    default_location_id,
    email,
    full_name,
    is_active
  )
  values (
    new.id,
    v_inv.business_id,
    v_inv.location_id,
    lower(new.email),
    v_full_name,
    true
  )
  on conflict (id) do nothing;

  insert into public.user_roles (
    user_id,
    role_id,
    business_id,
    assigned_by
  )
  values (
    new.id,
    v_inv.role_id,
    v_inv.business_id,
    v_inv.invited_by
  )
  on conflict (user_id, role_id) do nothing;

  update public.invitations
  set
    status = 'accepted',
    accepted_by = new.id,
    accepted_at = now()
  where id = v_inv.id;

  insert into public.audit_logs (
    business_id,
    actor_user_id,
    actor_email,
    module,
    action,
    entity_type,
    entity_id,
    severity,
    after_data,
    metadata
  )
  values (
    v_inv.business_id,
    new.id,
    lower(new.email),
    'security',
    'user_provisioned',
    'profile',
    new.id::text,
    'info',
    jsonb_build_object('email', lower(new.email), 'role_id', v_inv.role_id, 'location_id', v_inv.location_id),
    jsonb_build_object('invitation_id', v_inv.id)
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- 7. Strict schema & function execution grants
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on function private.current_business_id() to authenticated;
grant execute on function private.is_active_user() to authenticated;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.has_permission(text) to authenticated;

-- Revoke anon access on all Phase 2 tables (no public API exposure)
revoke all on public.businesses, public.locations, public.business_settings,
  public.profiles, public.roles, public.permissions, public.role_permissions,
  public.user_roles, public.user_permissions, public.invitations,
  public.feature_flags, public.idempotency_keys, public.audit_logs
  from anon;

grant select, insert, update, delete on
  public.businesses, public.locations, public.business_settings,
  public.profiles, public.roles, public.permissions, public.role_permissions,
  public.user_roles, public.user_permissions, public.invitations,
  public.feature_flags, public.idempotency_keys, public.audit_logs
  to authenticated;

-- 8. Enable RLS on every public table
alter table public.businesses enable row level security;
alter table public.locations enable row level security;
alter table public.business_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_permissions enable row level security;
alter table public.invitations enable row level security;
alter table public.feature_flags enable row level security;
alter table public.idempotency_keys enable row level security;
alter table public.audit_logs enable row level security;

-- Drop & recreate policies cleanly for idempotency
-- businesses
drop policy if exists businesses_select on public.businesses;
create policy businesses_select on public.businesses
  for select to authenticated
  using (id = (select private.current_business_id()));

drop policy if exists businesses_update on public.businesses;
create policy businesses_update on public.businesses
  for update to authenticated
  using (id = (select private.current_business_id()) and (select private.has_permission('settings.manage')))
  with check (id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

-- locations
drop policy if exists locations_select on public.locations;
create policy locations_select on public.locations
  for select to authenticated
  using (business_id = (select private.current_business_id()));

drop policy if exists locations_insert on public.locations;
create policy locations_insert on public.locations
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

drop policy if exists locations_update on public.locations;
create policy locations_update on public.locations
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

drop policy if exists locations_delete on public.locations;
create policy locations_delete on public.locations
  for delete to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

-- business_settings
drop policy if exists business_settings_select on public.business_settings;
create policy business_settings_select on public.business_settings
  for select to authenticated
  using (business_id = (select private.current_business_id()));

drop policy if exists business_settings_update on public.business_settings;
create policy business_settings_update on public.business_settings
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (
      business_id = (select private.current_business_id())
      and (
        (select private.has_permission('users.view'))
        or (select private.has_permission('users.manage'))
      )
    )
  );

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (
    (id = (select auth.uid()) and (select private.is_active_user()))
    or (
      business_id = (select private.current_business_id())
      and (select private.has_permission('users.manage'))
    )
  )
  with check (
    (id = (select auth.uid()) and (select private.is_active_user()))
    or (
      business_id = (select private.current_business_id())
      and (select private.has_permission('users.manage'))
    )
  );

-- permissions (read-only global catalog for authenticated users)
drop policy if exists permissions_select on public.permissions;
create policy permissions_select on public.permissions
  for select to authenticated
  using (true);

-- roles
drop policy if exists roles_select on public.roles;
create policy roles_select on public.roles
  for select to authenticated
  using (business_id = (select private.current_business_id()));

drop policy if exists roles_insert on public.roles;
create policy roles_insert on public.roles
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('roles.manage')));

drop policy if exists roles_update on public.roles;
create policy roles_update on public.roles
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('roles.manage')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('roles.manage')));

drop policy if exists roles_delete on public.roles;
create policy roles_delete on public.roles
  for delete to authenticated
  using (
    business_id = (select private.current_business_id())
    and (select private.has_permission('roles.manage'))
    and is_system = false
  );

-- role_permissions
drop policy if exists role_permissions_select on public.role_permissions;
create policy role_permissions_select on public.role_permissions
  for select to authenticated
  using (business_id = (select private.current_business_id()));

drop policy if exists role_permissions_insert on public.role_permissions;
create policy role_permissions_insert on public.role_permissions
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('roles.manage')));

drop policy if exists role_permissions_delete on public.role_permissions;
create policy role_permissions_delete on public.role_permissions
  for delete to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('roles.manage')));

-- user_roles
drop policy if exists user_roles_select on public.user_roles;
create policy user_roles_select on public.user_roles
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      business_id = (select private.current_business_id())
      and (
        (select private.has_permission('users.view'))
        or (select private.has_permission('users.manage'))
        or (select private.has_permission('roles.manage'))
      )
    )
  );

drop policy if exists user_roles_insert on public.user_roles;
create policy user_roles_insert on public.user_roles
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.manage'))
      or (select private.has_permission('roles.manage'))
    )
  );

drop policy if exists user_roles_delete on public.user_roles;
create policy user_roles_delete on public.user_roles
  for delete to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.manage'))
      or (select private.has_permission('roles.manage'))
    )
  );

-- user_permissions
drop policy if exists user_permissions_select on public.user_permissions;
create policy user_permissions_select on public.user_permissions
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      business_id = (select private.current_business_id())
      and (
        (select private.has_permission('users.view'))
        or (select private.has_permission('users.manage'))
        or (select private.has_permission('roles.manage'))
      )
    )
  );

drop policy if exists user_permissions_insert on public.user_permissions;
create policy user_permissions_insert on public.user_permissions
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.manage'))
      or (select private.has_permission('roles.manage'))
    )
  );

drop policy if exists user_permissions_update on public.user_permissions;
create policy user_permissions_update on public.user_permissions
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.manage'))
      or (select private.has_permission('roles.manage'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.manage'))
      or (select private.has_permission('roles.manage'))
    )
  );

drop policy if exists user_permissions_delete on public.user_permissions;
create policy user_permissions_delete on public.user_permissions
  for delete to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.manage'))
      or (select private.has_permission('roles.manage'))
    )
  );

-- invitations
drop policy if exists invitations_select on public.invitations;
create policy invitations_select on public.invitations
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('users.view'))
      or (select private.has_permission('users.manage'))
    )
  );

drop policy if exists invitations_insert on public.invitations;
create policy invitations_insert on public.invitations
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('users.manage')));

drop policy if exists invitations_update on public.invitations;
create policy invitations_update on public.invitations
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('users.manage')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('users.manage')));

-- feature_flags
drop policy if exists feature_flags_select on public.feature_flags;
create policy feature_flags_select on public.feature_flags
  for select to authenticated
  using (business_id = (select private.current_business_id()));

drop policy if exists feature_flags_insert on public.feature_flags;
create policy feature_flags_insert on public.feature_flags
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

drop policy if exists feature_flags_update on public.feature_flags;
create policy feature_flags_update on public.feature_flags
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('settings.manage')));

-- idempotency_keys (append-only per active business member)
drop policy if exists idempotency_keys_select on public.idempotency_keys;
create policy idempotency_keys_select on public.idempotency_keys
  for select to authenticated
  using (business_id = (select private.current_business_id()));

drop policy if exists idempotency_keys_insert on public.idempotency_keys;
create policy idempotency_keys_insert on public.idempotency_keys
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and actor_user_id = (select auth.uid())
  );

-- audit_logs (SELECT requires audit_logs.view; INSERT scoped to active actor; UPDATE/DELETE blocked by trigger + no policy)
drop policy if exists audit_logs_select on public.audit_logs;
create policy audit_logs_select on public.audit_logs
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (select private.has_permission('audit_logs.view'))
  );

drop policy if exists audit_logs_insert on public.audit_logs;
create policy audit_logs_insert on public.audit_logs
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and actor_user_id = (select auth.uid())
  );
