-- Phase 5 Migration 0012: Strict RLS Policies & Atomic Purchasing / Accounting RPCs
-- All public.rpc_* functions are SECURITY INVOKER with SET search_path = '' and scalar variables.

-- 1. Revoke anon & grant authenticated base privileges
revoke all on
  public.suppliers, public.purchase_requisitions, public.purchase_orders, public.purchase_order_items,
  public.goods_receipts, public.goods_receipt_items, public.supplier_invoices,
  public.supplier_payments, public.purchase_returns,
  public.accounts, public.journal_entries, public.journal_entry_lines,
  public.expense_categories, public.expenses,
  public.bank_accounts, public.bank_transactions, public.reconciliations,
  public.tax_rates, public.gst_returns_working
  from anon;

grant select, insert, update, delete on
  public.suppliers, public.purchase_requisitions, public.purchase_orders, public.purchase_order_items,
  public.goods_receipts, public.goods_receipt_items, public.supplier_invoices,
  public.supplier_payments, public.purchase_returns,
  public.accounts, public.journal_entries, public.journal_entry_lines,
  public.expense_categories, public.expenses,
  public.bank_accounts, public.bank_transactions, public.reconciliations,
  public.tax_rates, public.gst_returns_working
  to authenticated;

-- 2. Enable RLS on all 19 Phase 5 tables
alter table public.suppliers enable row level security;
alter table public.purchase_requisitions enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.purchase_order_items enable row level security;
alter table public.goods_receipts enable row level security;
alter table public.goods_receipt_items enable row level security;
alter table public.supplier_invoices enable row level security;
alter table public.supplier_payments enable row level security;
alter table public.purchase_returns enable row level security;
alter table public.accounts enable row level security;
alter table public.journal_entries enable row level security;
alter table public.journal_entry_lines enable row level security;
alter table public.expense_categories enable row level security;
alter table public.expenses enable row level security;
alter table public.bank_accounts enable row level security;
alter table public.bank_transactions enable row level security;
alter table public.reconciliations enable row level security;
alter table public.tax_rates enable row level security;
alter table public.gst_returns_working enable row level security;

-- ============================================================
-- A. PURCHASING RLS
-- ============================================================

-- suppliers
drop policy if exists suppliers_select on public.suppliers;
create policy suppliers_select on public.suppliers
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('purchases.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists suppliers_insert on public.suppliers;
create policy suppliers_insert on public.suppliers
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('purchases.create')));
drop policy if exists suppliers_update on public.suppliers;
create policy suppliers_update on public.suppliers
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('purchases.create')) or (select private.has_permission('purchases.approve')))
  )
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('purchases.create')) or (select private.has_permission('purchases.approve')))
  );

-- purchase_requisitions / purchase_orders / purchase_order_items
do $$
declare
  tbl text;
begin
  foreach tbl in array array['purchase_requisitions', 'purchase_orders', 'purchase_order_items'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.view'')) or (select private.has_permission(''finance.view''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and (select private.has_permission(''purchases.create'')))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.create'')) or (select private.has_permission(''purchases.approve'')) or (select private.has_permission(''purchases.receive'')))) with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.create'')) or (select private.has_permission(''purchases.approve'')) or (select private.has_permission(''purchases.receive''))))',
      tbl, tbl
    );
  end loop;
end $$;

-- goods_receipts / goods_receipt_items
do $$
declare
  tbl text;
begin
  foreach tbl in array array['goods_receipts', 'goods_receipt_items'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.view'')) or (select private.has_permission(''inventory.view'')) or (select private.has_permission(''finance.view''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.receive'')) or (select private.has_permission(''inventory.receive''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.receive'')) or (select private.has_permission(''purchases.approve'')))) with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''purchases.receive'')) or (select private.has_permission(''purchases.approve''))))',
      tbl, tbl
    );
  end loop;
end $$;

-- supplier_invoices (strict: purchases.view, finance.view, or gst.view — NO sales_pos_staff/kitchen_staff)
drop policy if exists supplier_invoices_select on public.supplier_invoices;
create policy supplier_invoices_select on public.supplier_invoices
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('purchases.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists supplier_invoices_insert on public.supplier_invoices;
create policy supplier_invoices_insert on public.supplier_invoices
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('purchases.create')) or (select private.has_permission('finance.post_journal')))
  );
drop policy if exists supplier_invoices_update on public.supplier_invoices;
create policy supplier_invoices_update on public.supplier_invoices
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('finance.post_journal'))
      or (select private.has_permission('finance.manage_expenses'))
      or (select private.has_permission('gst.manage_rates'))
      or (select private.has_permission('purchases.approve'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('finance.post_journal'))
      or (select private.has_permission('finance.manage_expenses'))
      or (select private.has_permission('gst.manage_rates'))
      or (select private.has_permission('purchases.approve'))
    )
  );

-- supplier_payments (append-only)
drop policy if exists supplier_payments_select on public.supplier_payments;
create policy supplier_payments_select on public.supplier_payments
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('purchases.view')) or (select private.has_permission('finance.view')))
  );
drop policy if exists supplier_payments_insert on public.supplier_payments;
create policy supplier_payments_insert on public.supplier_payments
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.post_journal')) or (select private.has_permission('finance.manage_expenses')))
  );

-- purchase_returns
drop policy if exists purchase_returns_select on public.purchase_returns;
create policy purchase_returns_select on public.purchase_returns
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('purchases.view'))
      or (select private.has_permission('finance.view'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists purchase_returns_insert on public.purchase_returns;
create policy purchase_returns_insert on public.purchase_returns
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('purchases.create')) or (select private.has_permission('purchases.approve')))
  );

-- ============================================================
-- B. FINANCE & ACCOUNTING RLS (Strict Separation of Duties)
-- ============================================================

-- accounts
drop policy if exists accounts_select on public.accounts;
create policy accounts_select on public.accounts
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('finance.view'))
      or (select private.has_permission('finance.reports'))
      or (select private.has_permission('finance.manage_expenses'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists accounts_insert on public.accounts;
create policy accounts_insert on public.accounts
  for insert to authenticated
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('finance.post_journal')));
drop policy if exists accounts_update on public.accounts;
create policy accounts_update on public.accounts
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('finance.post_journal')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('finance.post_journal')));

-- journal_entries (SELECT finance.view/reports; INSERT post_journal/manage_expenses; UPDATE post_journal; NO DELETE)
drop policy if exists journal_entries_select on public.journal_entries;
create policy journal_entries_select on public.journal_entries
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.view')) or (select private.has_permission('finance.reports')))
  );
drop policy if exists journal_entries_insert on public.journal_entries;
create policy journal_entries_insert on public.journal_entries
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.post_journal')) or (select private.has_permission('finance.manage_expenses')))
  );
drop policy if exists journal_entries_update on public.journal_entries;
create policy journal_entries_update on public.journal_entries
  for update to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('finance.post_journal')))
  with check (business_id = (select private.current_business_id()) and (select private.has_permission('finance.post_journal')));

-- journal_entry_lines (append-only)
drop policy if exists journal_entry_lines_select on public.journal_entry_lines;
create policy journal_entry_lines_select on public.journal_entry_lines
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.view')) or (select private.has_permission('finance.reports')))
  );
drop policy if exists journal_entry_lines_insert on public.journal_entry_lines;
create policy journal_entry_lines_insert on public.journal_entry_lines
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.post_journal')) or (select private.has_permission('finance.manage_expenses')))
  );

-- expense_categories
drop policy if exists expense_categories_select on public.expense_categories;
create policy expense_categories_select on public.expense_categories
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.view')) or (select private.has_permission('finance.manage_expenses')))
  );
drop policy if exists expense_categories_insert on public.expense_categories;
create policy expense_categories_insert on public.expense_categories
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal')))
  );
drop policy if exists expense_categories_update on public.expense_categories;
create policy expense_categories_update on public.expense_categories
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal')))
  )
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal')))
  );

-- expenses
drop policy if exists expenses_select on public.expenses;
create policy expenses_select on public.expenses
  for select to authenticated
  using (
    business_id = (select private.current_business_id())
    and (
      (select private.has_permission('finance.view'))
      or (select private.has_permission('finance.manage_expenses'))
      or (select private.has_permission('gst.view'))
    )
  );
drop policy if exists expenses_insert on public.expenses;
create policy expenses_insert on public.expenses
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal')))
  );
drop policy if exists expenses_update on public.expenses;
create policy expenses_update on public.expenses
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal')))
  )
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal')))
  );

-- bank_accounts, bank_transactions, reconciliations
do $$
declare
  tbl text;
begin
  foreach tbl in array array['bank_accounts', 'bank_transactions', 'reconciliations'] loop
    execute format('drop policy if exists %I_select on public.%I', tbl, tbl);
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (business_id = (select private.current_business_id()) and ((select private.has_permission(''finance.view'')) or (select private.has_permission(''finance.reports''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_insert on public.%I', tbl, tbl);
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (business_id = (select private.current_business_id()) and ((select private.has_permission(''finance.post_journal'')) or (select private.has_permission(''finance.manage_expenses''))))',
      tbl, tbl
    );
    execute format('drop policy if exists %I_update on public.%I', tbl, tbl);
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (business_id = (select private.current_business_id()) and (select private.has_permission(''finance.post_journal''))) with check (business_id = (select private.current_business_id()) and (select private.has_permission(''finance.post_journal'')))',
      tbl, tbl
    );
  end loop;
end $$;

-- ============================================================
-- C. GST RLS
-- ============================================================

-- tax_rates (readable by active business members; mutable by gst.manage_rates or settings.manage)
drop policy if exists tax_rates_select on public.tax_rates;
create policy tax_rates_select on public.tax_rates
  for select to authenticated
  using (business_id = (select private.current_business_id()));
drop policy if exists tax_rates_insert on public.tax_rates;
create policy tax_rates_insert on public.tax_rates
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('gst.manage_rates')) or (select private.has_permission('settings.manage')))
  );
drop policy if exists tax_rates_update on public.tax_rates;
create policy tax_rates_update on public.tax_rates
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('gst.manage_rates')) or (select private.has_permission('settings.manage')))
  )
  with check (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('gst.manage_rates')) or (select private.has_permission('settings.manage')))
  );
drop policy if exists tax_rates_delete on public.tax_rates;
create policy tax_rates_delete on public.tax_rates
  for delete to authenticated
  using (
    business_id = (select private.current_business_id())
    and ((select private.has_permission('gst.manage_rates')) or (select private.has_permission('settings.manage')))
  );

-- gst_returns_working
drop policy if exists gst_returns_working_select on public.gst_returns_working;
create policy gst_returns_working_select on public.gst_returns_working
  for select to authenticated
  using (business_id = (select private.current_business_id()) and (select private.has_permission('gst.view')));
drop policy if exists gst_returns_working_insert on public.gst_returns_working;
create policy gst_returns_working_insert on public.gst_returns_working
  for insert to authenticated
  with check (
    business_id = (select private.current_business_id())
    and (select private.has_permission('gst.view'))
    and (
      (select private.has_permission('gst.manage_rates'))
      or (select private.has_permission('gst.export'))
      or (select private.has_permission('finance.reports'))
    )
  );
drop policy if exists gst_returns_working_update on public.gst_returns_working;
create policy gst_returns_working_update on public.gst_returns_working
  for update to authenticated
  using (
    business_id = (select private.current_business_id())
    and (select private.has_permission('gst.view'))
    and (
      (select private.has_permission('gst.manage_rates'))
      or (select private.has_permission('gst.export'))
      or (select private.has_permission('finance.reports'))
    )
  )
  with check (
    business_id = (select private.current_business_id())
    and (select private.has_permission('gst.view'))
    and (
      (select private.has_permission('gst.manage_rates'))
      or (select private.has_permission('gst.export'))
      or (select private.has_permission('finance.reports'))
    )
  );

-- ============================================================
-- D. ATOMIC SECURITY INVOKER RPCs (6)
-- ============================================================

-- 1. rpc_post_journal_entry
create or replace function public.rpc_post_journal_entry(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_entry_date date := coalesce(nullif(p_payload ->> 'entry_date', '')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_source_type text := coalesce(nullif(p_payload ->> 'source_type', ''), 'manual');
  v_source_id uuid := nullif(coalesce(p_payload ->> 'source_id', ''), '')::uuid;
  v_ref_no text := coalesce(trim(p_payload ->> 'reference_number'), '');
  v_narration text := coalesce(trim(p_payload ->> 'narration'), '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_lines jsonb := p_payload -> 'lines';
  v_existing_id uuid;
  v_existing_num text;
  v_total_debit numeric(14,2) := 0;
  v_total_credit numeric(14,2) := 0;
  v_line jsonb;
  v_line_num int := 0;
  v_debit numeric(14,2);
  v_credit numeric(14,2);
  v_acct_id uuid;
  v_acct_ok boolean;
  v_entry_number text;
  v_entry_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;

  if v_source_type = 'expense' then
    if not ((select private.has_permission('finance.post_journal')) or (select private.has_permission('finance.manage_expenses'))) then
      raise exception 'Insufficient permission to post expense journal.';
    end if;
  else
    if not (select private.has_permission('finance.post_journal')) then
      raise exception 'Insufficient permission to post journal entries.';
    end if;
  end if;

  if length(v_narration) < 3 then
    raise exception 'Journal narration must be at least 3 characters.';
  end if;

  if v_lines is null or jsonb_typeof(v_lines) <> 'array' or jsonb_array_length(v_lines) < 2 then
    raise exception 'A double-entry journal requires at least 2 lines.';
  end if;

  if v_idempotency_key is not null then
    select id, entry_number into v_existing_id, v_existing_num
    from public.journal_entries
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object(
        'duplicate', true,
        'journal_entry_id', v_existing_id,
        'entry_number', v_existing_num
      );
    end if;
  end if;

  -- First pass: validate every line & balance strictly
  for v_line in select * from jsonb_array_elements(v_lines) loop
    v_acct_id := nullif(coalesce(v_line ->> 'account_id', ''), '')::uuid;
    v_debit := round(coalesce((v_line ->> 'debit_amount')::numeric, 0), 2);
    v_credit := round(coalesce((v_line ->> 'credit_amount')::numeric, 0), 2);

    if v_acct_id is null then
      raise exception 'Every journal line must reference an account.';
    end if;
    select exists(
      select 1 from public.accounts where id = v_acct_id and business_id = v_business_id and is_active = true
    ) into v_acct_ok;
    if not v_acct_ok then
      raise exception 'Referenced ledger account not found or inactive.';
    end if;

    if v_debit < 0 or v_credit < 0 then
      raise exception 'Debit and credit amounts cannot be negative.';
    end if;
    if (v_debit > 0 and v_credit > 0) or (v_debit = 0 and v_credit = 0) then
      raise exception 'Each journal line must have strictly either a debit or a credit amount.';
    end if;

    v_total_debit := round(v_total_debit + v_debit, 2);
    v_total_credit := round(v_total_credit + v_credit, 2);
  end loop;

  if v_total_debit <= 0 or v_total_debit <> v_total_credit then
    raise exception 'Unbalanced journal entry: Total Debits (%) must equal Total Credits (%).', v_total_debit, v_total_credit;
  end if;

  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  v_entry_number := private.next_doc_number(v_business_id, 'journal', 'JRN');

  insert into public.journal_entries (
    business_id, location_id, entry_number, entry_date, status,
    source_type, source_id, reference_number, narration,
    total_debit, total_credit, idempotency_key, posted_by, posted_at
  )
  values (
    v_business_id, v_location_id, v_entry_number, v_entry_date, 'posted',
    v_source_type, v_source_id, v_ref_no, v_narration,
    v_total_debit, v_total_credit, v_idempotency_key, v_uid, now()
  )
  returning id into v_entry_id;

  for v_line in select * from jsonb_array_elements(v_lines) loop
    v_line_num := v_line_num + 1;
    insert into public.journal_entry_lines (
      business_id, journal_entry_id, account_id, line_number,
      description, debit_amount, credit_amount
    )
    values (
      v_business_id,
      v_entry_id,
      (v_line ->> 'account_id')::uuid,
      v_line_num,
      coalesce(trim(v_line ->> 'description'), ''),
      round(coalesce((v_line ->> 'debit_amount')::numeric, 0), 2),
      round(coalesce((v_line ->> 'credit_amount')::numeric, 0), 2)
    );
  end loop;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'finance', 'post_journal_entry', 'journal_entry', v_entry_id, 'info',
    jsonb_build_object(
      'entry_number', v_entry_number,
      'source_type', v_source_type,
      'total_debit', v_total_debit,
      'total_credit', v_total_credit
    )
  );

  return jsonb_build_object(
    'duplicate', false,
    'journal_entry_id', v_entry_id,
    'entry_number', v_entry_number,
    'total_debit', v_total_debit,
    'total_credit', v_total_credit
  );
end;
$$;

revoke all on function public.rpc_post_journal_entry(jsonb) from public, anon;
grant execute on function public.rpc_post_journal_entry(jsonb) to authenticated;

-- 2. rpc_reverse_journal_entry
create or replace function public.rpc_reverse_journal_entry(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_orig_id uuid := (p_payload ->> 'journal_entry_id')::uuid;
  v_reason text := coalesce(trim(p_payload ->> 'reason'), '');
  v_orig_status text;
  v_orig_num text;
  v_orig_loc uuid;
  v_orig_debit numeric(14,2);
  v_orig_credit numeric(14,2);
  v_rev_num text;
  v_rev_id uuid;
  v_line_num int := 0;
  v_acct_id uuid;
  v_desc text;
  v_d numeric(14,2);
  v_c numeric(14,2);
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not (select private.has_permission('finance.post_journal')) then
    raise exception 'Insufficient permission to reverse journal entries.';
  end if;
  if length(v_reason) < 5 then
    raise exception 'A reversal reason of at least 5 characters is required.';
  end if;

  select status, entry_number, location_id, total_debit, total_credit
  into v_orig_status, v_orig_num, v_orig_loc, v_orig_debit, v_orig_credit
  from public.journal_entries
  where id = v_orig_id and business_id = v_business_id
  for update;

  if v_orig_num is null then
    raise exception 'Journal entry not found.';
  end if;
  if v_orig_status = 'reversed' then
    raise exception 'Journal entry % has already been reversed.', v_orig_num;
  end if;
  if v_orig_status <> 'posted' then
    raise exception 'Only posted journal entries can be reversed.';
  end if;

  v_rev_num := private.next_doc_number(v_business_id, 'journal', 'JRN');

  insert into public.journal_entries (
    business_id, location_id, entry_number, entry_date, status,
    source_type, source_id, reference_number, narration,
    total_debit, total_credit, reversed_entry_id, reversal_reason,
    posted_by, posted_at
  )
  values (
    v_business_id, v_orig_loc, v_rev_num, (now() at time zone 'Asia/Kolkata')::date, 'posted',
    'reversal', v_orig_id, v_orig_num, 'Reversal of ' || v_orig_num || ': ' || v_reason,
    v_orig_credit, v_orig_debit, v_orig_id, v_reason,
    v_uid, now()
  )
  returning id into v_rev_id;

  -- Swap debits <-> credits cleanly
  for v_acct_id, v_desc, v_d, v_c in
    select account_id, description, debit_amount, credit_amount
    from public.journal_entry_lines
    where journal_entry_id = v_orig_id and business_id = v_business_id
    order by line_number asc
  loop
    v_line_num := v_line_num + 1;
    insert into public.journal_entry_lines (
      business_id, journal_entry_id, account_id, line_number,
      description, debit_amount, credit_amount
    )
    values (
      v_business_id, v_rev_id, v_acct_id, v_line_num,
      'Rev: ' || v_desc, v_c, v_d
    );
  end loop;

  update public.journal_entries
  set status = 'reversed',
      reversal_reason = v_reason,
      updated_at = now()
  where id = v_orig_id;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'finance', 'reverse_journal_entry', 'journal_entry', v_orig_id, 'warning',
    jsonb_build_object('original_number', v_orig_num, 'reversal_id', v_rev_id, 'reversal_number', v_rev_num, 'reason', v_reason)
  );

  return jsonb_build_object(
    'original_entry_id', v_orig_id,
    'reversal_entry_id', v_rev_id,
    'reversal_entry_number', v_rev_num
  );
end;
$$;

revoke all on function public.rpc_reverse_journal_entry(jsonb) from public, anon;
grant execute on function public.rpc_reverse_journal_entry(jsonb) to authenticated;

-- 3. rpc_receive_purchase_goods (GRN -> Phase 4 stock ledger)
create or replace function public.rpc_receive_purchase_goods(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_supplier_id uuid := (p_payload ->> 'supplier_id')::uuid;
  v_po_id uuid := nullif(coalesce(p_payload ->> 'purchase_order_id', ''), '')::uuid;
  v_received_date date := coalesce(nullif(p_payload ->> 'received_date', '')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_challan text := coalesce(trim(p_payload ->> 'challan_number'), '');
  v_qc_status text := coalesce(nullif(p_payload ->> 'qc_status', ''), 'passed');
  v_notes text := coalesce(p_payload ->> 'notes', '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_items jsonb := p_payload -> 'items';
  v_existing_id uuid;
  v_existing_num text;
  v_grn_prefix text := 'GRN';
  v_grn_number text;
  v_grn_id uuid;
  v_item jsonb;
  v_inv_item_id uuid;
  v_unit_id uuid;
  v_po_item_id uuid;
  v_rec_qty numeric(14,4);
  v_acc_qty numeric(14,4);
  v_rej_qty numeric(14,4);
  v_unit_cost numeric(14,4);
  v_batch_no text;
  v_mfg_date date;
  v_exp_date date;
  v_mov_res jsonb;
  v_mov_id uuid;
  v_all_received boolean;
  v_any_received boolean;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not ((select private.has_permission('purchases.receive')) or (select private.has_permission('inventory.receive'))) then
    raise exception 'Insufficient permission to receive goods.';
  end if;
  if v_supplier_id is null then
    raise exception 'Supplier is required.';
  end if;
  if v_items is null or jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) = 0 then
    raise exception 'GRN must contain at least one item.';
  end if;

  if v_idempotency_key is not null then
    select id, grn_number into v_existing_id, v_existing_num
    from public.goods_receipts
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'grn_id', v_existing_id, 'grn_number', v_existing_num);
    end if;
  end if;

  select coalesce(grn_prefix, 'GRN') into v_grn_prefix
  from public.business_settings where business_id = v_business_id;

  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  v_grn_number := private.next_doc_number(v_business_id, 'grn', v_grn_prefix);

  insert into public.goods_receipts (
    business_id, location_id, supplier_id, purchase_order_id,
    grn_number, received_date, challan_number, qc_status, status,
    notes, received_by, idempotency_key
  )
  values (
    v_business_id, v_location_id, v_supplier_id, v_po_id,
    v_grn_number, v_received_date, v_challan, v_qc_status, 'posted',
    v_notes, v_uid, v_idempotency_key
  )
  returning id into v_grn_id;

  for v_item in select * from jsonb_array_elements(v_items) loop
    v_inv_item_id := (v_item ->> 'inventory_item_id')::uuid;
    v_unit_id := (v_item ->> 'unit_id')::uuid;
    v_po_item_id := nullif(coalesce(v_item ->> 'purchase_order_item_id', ''), '')::uuid;
    v_rec_qty := round(coalesce((v_item ->> 'received_qty')::numeric, 0), 4);
    v_acc_qty := round(coalesce((v_item ->> 'accepted_qty')::numeric, v_rec_qty), 4);
    v_rej_qty := round(greatest(v_rec_qty - v_acc_qty, 0), 4);
    v_unit_cost := round(coalesce((v_item ->> 'unit_cost')::numeric, 0), 4);
    v_batch_no := nullif(trim(coalesce(v_item ->> 'batch_number', '')), '');
    v_mfg_date := nullif(coalesce(v_item ->> 'manufacturing_date', ''), '')::date;
    v_exp_date := nullif(coalesce(v_item ->> 'expiry_date', ''), '')::date;

    if v_rec_qty <= 0 then
      raise exception 'Received quantity must be greater than zero.';
    end if;

    v_mov_id := null;
    if v_acc_qty > 0 then
      v_mov_res := public.rpc_post_stock_movement(jsonb_build_object(
        'location_id', v_location_id,
        'inventory_item_id', v_inv_item_id,
        'movement_type', 'receipt',
        'quantity', v_acc_qty,
        'unit_id', v_unit_id,
        'unit_cost', v_unit_cost,
        'batch_number', v_batch_no,
        'manufacturing_date', v_mfg_date,
        'expiry_date', v_exp_date,
        'reference_type', 'goods_receipt',
        'reference_id', v_grn_id,
        'reference_number', v_grn_number,
        'reason', 'GRN ' || v_grn_number,
        'idempotency_key', 'grn_' || v_grn_id::text || '_' || v_inv_item_id::text || '_' || coalesce(v_batch_no, '')
      ));
      v_mov_id := (v_mov_res ->> 'movement_id')::uuid;
    end if;

    insert into public.goods_receipt_items (
      business_id, goods_receipt_id, purchase_order_item_id, inventory_item_id,
      unit_id, received_qty, accepted_qty, rejected_qty, unit_cost,
      batch_number, manufacturing_date, expiry_date, stock_movement_id
    )
    values (
      v_business_id, v_grn_id, v_po_item_id, v_inv_item_id,
      v_unit_id, v_rec_qty, v_acc_qty, v_rej_qty, v_unit_cost,
      coalesce(v_batch_no, ''), v_mfg_date, v_exp_date, v_mov_id
    );

    if v_po_item_id is not null then
      update public.purchase_order_items
      set received_qty = received_qty + v_acc_qty,
          updated_at = now()
      where id = v_po_item_id and business_id = v_business_id;
    end if;
  end loop;

  if v_po_id is not null then
    select
      bool_and(received_qty >= ordered_qty),
      bool_or(received_qty > 0)
    into v_all_received, v_any_received
    from public.purchase_order_items
    where purchase_order_id = v_po_id and business_id = v_business_id;

    update public.purchase_orders
    set status = case
      when coalesce(v_all_received, false) then 'received'
      when coalesce(v_any_received, false) then 'partially_received'
      else status
    end,
    updated_at = now()
    where id = v_po_id and business_id = v_business_id;
  end if;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'purchases', 'goods_receipt', 'goods_receipt', v_grn_id, 'info',
    jsonb_build_object('grn_number', v_grn_number, 'supplier_id', v_supplier_id, 'po_id', v_po_id)
  );

  return jsonb_build_object(
    'duplicate', false,
    'grn_id', v_grn_id,
    'grn_number', v_grn_number
  );
end;
$$;

revoke all on function public.rpc_receive_purchase_goods(jsonb) from public, anon;
grant execute on function public.rpc_receive_purchase_goods(jsonb) to authenticated;

-- 4. rpc_record_supplier_invoice (computes GST split + ITC eligibility + optional balanced AP journal)
create or replace function public.rpc_record_supplier_invoice(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_supplier_id uuid := (p_payload ->> 'supplier_id')::uuid;
  v_po_id uuid := nullif(coalesce(p_payload ->> 'purchase_order_id', ''), '')::uuid;
  v_grn_id uuid := nullif(coalesce(p_payload ->> 'goods_receipt_id', ''), '')::uuid;
  v_sup_inv_no text := coalesce(trim(p_payload ->> 'supplier_invoice_number'), '');
  v_inv_date date := coalesce(nullif(p_payload ->> 'invoice_date', '')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_due_date date := nullif(coalesce(p_payload ->> 'due_date', ''), '')::date;
  v_taxable numeric(14,2) := round(coalesce((p_payload ->> 'taxable_amount')::numeric, 0), 2);
  v_tax_total numeric(14,2) := round(coalesce((p_payload ->> 'tax_amount')::numeric, 0), 2);
  v_itc_elig text := coalesce(nullif(p_payload ->> 'itc_eligibility', ''), 'pending_review');
  v_itc_reason text := coalesce(trim(p_payload ->> 'itc_reason'), '');
  v_auto_post boolean := coalesce((p_payload ->> 'auto_post')::boolean, true);
  v_notes text := coalesce(p_payload ->> 'notes', '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_id uuid;
  v_existing_bill text;
  v_biz_state text := '06';
  v_sup_state text := '06';
  v_sup_gstin text := '';
  v_cgst numeric(14,2) := 0;
  v_sgst numeric(14,2) := 0;
  v_igst numeric(14,2) := 0;
  v_total numeric(14,2);
  v_bill_number text;
  v_inv_id uuid;
  v_je_id uuid;
  v_je_res jsonb;
  v_acct_inv uuid;
  v_acct_ap uuid;
  v_acct_cgst uuid;
  v_acct_sgst uuid;
  v_acct_igst uuid;
  v_lines jsonb := '[]'::jsonb;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not ((select private.has_permission('purchases.create')) or (select private.has_permission('finance.post_journal'))) then
    raise exception 'Insufficient permission to record supplier invoice.';
  end if;
  if length(v_sup_inv_no) < 1 then
    raise exception 'Supplier invoice number is required.';
  end if;
  if v_taxable < 0 or v_tax_total < 0 or (v_taxable + v_tax_total) <= 0 then
    raise exception 'Invoice total must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id, internal_bill_number into v_existing_id, v_existing_bill
    from public.supplier_invoices
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'supplier_invoice_id', v_existing_id, 'internal_bill_number', v_existing_bill);
    end if;
  end if;

  select coalesce(default_gst_state_code, '06') into v_biz_state
  from public.business_settings where business_id = v_business_id;

  select coalesce(nullif(p_payload ->> 'supplier_state_code', ''), state_code, '06'), gstin
  into v_sup_state, v_sup_gstin
  from public.suppliers where id = v_supplier_id and business_id = v_business_id;

  if v_sup_state is null then
    raise exception 'Supplier not found.';
  end if;

  if v_biz_state = v_sup_state then
    v_cgst := round(v_tax_total / 2.0, 2);
    v_sgst := round(v_tax_total - v_cgst, 2);
    v_igst := 0;
  else
    v_cgst := 0;
    v_sgst := 0;
    v_igst := v_tax_total;
  end if;
  v_total := round(v_taxable + v_tax_total, 2);

  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  v_bill_number := private.next_doc_number(v_business_id, 'bill', 'BILL');

  insert into public.supplier_invoices (
    business_id, location_id, supplier_id, purchase_order_id, goods_receipt_id,
    internal_bill_number, supplier_invoice_number, invoice_date, due_date,
    supplier_gstin, supplier_state_code, subtotal, taxable_amount,
    cgst_amount, sgst_amount, igst_amount, tax_amount, total_amount,
    itc_eligibility, itc_reason, notes, idempotency_key, created_by
  )
  values (
    v_business_id, v_location_id, v_supplier_id, v_po_id, v_grn_id,
    v_bill_number, v_sup_inv_no, v_inv_date, v_due_date,
    coalesce(v_sup_gstin, ''), v_sup_state, v_taxable, v_taxable,
    v_cgst, v_sgst, v_igst, v_tax_total, v_total,
    v_itc_elig, v_itc_reason, v_notes, v_idempotency_key, v_uid
  )
  returning id into v_inv_id;

  -- Optionally auto-post balanced double-entry journal when caller has finance.post_journal
  if v_auto_post and (select private.has_permission('finance.post_journal')) then
    select id into v_acct_inv from public.accounts where business_id = v_business_id and code = '1200' limit 1;
    select id into v_acct_ap from public.accounts where business_id = v_business_id and code = '2000' limit 1;
    select id into v_acct_cgst from public.accounts where business_id = v_business_id and code = '1400' limit 1;
    select id into v_acct_sgst from public.accounts where business_id = v_business_id and code = '1401' limit 1;
    select id into v_acct_igst from public.accounts where business_id = v_business_id and code = '1402' limit 1;

    if v_acct_inv is not null and v_acct_ap is not null then
      if v_itc_elig = 'eligible' and v_tax_total > 0 then
        v_lines := jsonb_build_array(
          jsonb_build_object('account_id', v_acct_inv, 'debit_amount', v_taxable, 'credit_amount', 0, 'description', 'Purchase bill ' || v_bill_number)
        );
        if v_cgst > 0 and v_acct_cgst is not null then
          v_lines := v_lines || jsonb_build_object('account_id', v_acct_cgst, 'debit_amount', v_cgst, 'credit_amount', 0, 'description', 'Input CGST ' || v_bill_number);
        end if;
        if v_sgst > 0 and v_acct_sgst is not null then
          v_lines := v_lines || jsonb_build_object('account_id', v_acct_sgst, 'debit_amount', v_sgst, 'credit_amount', 0, 'description', 'Input SGST ' || v_bill_number);
        end if;
        if v_igst > 0 and v_acct_igst is not null then
          v_lines := v_lines || jsonb_build_object('account_id', v_acct_igst, 'debit_amount', v_igst, 'credit_amount', 0, 'description', 'Input IGST ' || v_bill_number);
        end if;
      else
        -- Ineligible / pending review GST is capitalised into Inventory cost rather than claimed as ITC
        v_lines := jsonb_build_array(
          jsonb_build_object('account_id', v_acct_inv, 'debit_amount', v_total, 'credit_amount', 0, 'description', 'Purchase bill ' || v_bill_number || ' (incl. non-ITC GST)')
        );
      end if;

      v_lines := v_lines || jsonb_build_object('account_id', v_acct_ap, 'debit_amount', 0, 'credit_amount', v_total, 'description', 'AP ' || v_sup_inv_no);

      v_je_res := public.rpc_post_journal_entry(jsonb_build_object(
        'location_id', v_location_id,
        'entry_date', v_inv_date,
        'source_type', 'purchase_invoice',
        'source_id', v_inv_id,
        'reference_number', v_sup_inv_no,
        'narration', 'Supplier invoice ' || v_sup_inv_no || ' (' || v_bill_number || ')',
        'lines', v_lines,
        'idempotency_key', 'je_bill_' || v_inv_id::text
      ));
      v_je_id := (v_je_res ->> 'journal_entry_id')::uuid;

      update public.supplier_invoices set journal_entry_id = v_je_id where id = v_inv_id;
    end if;
  end if;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'purchases', 'record_supplier_invoice', 'supplier_invoice', v_inv_id, 'info',
    jsonb_build_object('internal_bill_number', v_bill_number, 'total_amount', v_total, 'itc_eligibility', v_itc_elig, 'journal_entry_id', v_je_id)
  );

  return jsonb_build_object(
    'duplicate', false,
    'supplier_invoice_id', v_inv_id,
    'internal_bill_number', v_bill_number,
    'total_amount', v_total,
    'journal_entry_id', v_je_id
  );
end;
$$;

revoke all on function public.rpc_record_supplier_invoice(jsonb) from public, anon;
grant execute on function public.rpc_record_supplier_invoice(jsonb) to authenticated;

-- 5. rpc_record_supplier_payment
create or replace function public.rpc_record_supplier_payment(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_supplier_id uuid := (p_payload ->> 'supplier_id')::uuid;
  v_inv_id uuid := nullif(coalesce(p_payload ->> 'supplier_invoice_id', ''), '')::uuid;
  v_pay_date date := coalesce(nullif(p_payload ->> 'payment_date', '')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_amount numeric(14,2) := round(coalesce((p_payload ->> 'amount')::numeric, 0), 2);
  v_method text := coalesce(nullif(p_payload ->> 'payment_method', ''), 'bank_transfer');
  v_ref text := coalesce(trim(p_payload ->> 'reference_number'), '');
  v_bank_id uuid := nullif(coalesce(p_payload ->> 'bank_account_id', ''), '')::uuid;
  v_notes text := coalesce(p_payload ->> 'notes', '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_id uuid;
  v_existing_num text;
  v_inv_total numeric(14,2);
  v_inv_paid numeric(14,2);
  v_inv_bal numeric(14,2);
  v_pay_number text;
  v_pay_id uuid;
  v_acct_ap uuid;
  v_acct_pay uuid;
  v_pay_code text;
  v_je_res jsonb;
  v_je_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not ((select private.has_permission('finance.post_journal')) or (select private.has_permission('finance.manage_expenses'))) then
    raise exception 'Insufficient permission to record supplier payment.';
  end if;
  if v_amount <= 0 then
    raise exception 'Payment amount must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id, payment_number into v_existing_id, v_existing_num
    from public.supplier_payments
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'payment_id', v_existing_id, 'payment_number', v_existing_num);
    end if;
  end if;

  if v_inv_id is not null then
    select total_amount, paid_amount into v_inv_total, v_inv_paid
    from public.supplier_invoices
    where id = v_inv_id and business_id = v_business_id
    for update;

    if v_inv_total is null then
      raise exception 'Supplier invoice not found.';
    end if;
    v_inv_bal := round(v_inv_total - v_inv_paid, 2);
    if v_amount > v_inv_bal then
      raise exception 'Payment amount (%) exceeds balance due (%).', v_amount, v_inv_bal;
    end if;

    update public.supplier_invoices
    set paid_amount = round(paid_amount + v_amount, 2),
        payment_status = case
          when round(paid_amount + v_amount, 2) >= total_amount then 'paid'
          else 'partial'
        end,
        updated_at = now()
    where id = v_inv_id;
  end if;

  v_pay_number := private.next_doc_number(v_business_id, 'spay', 'SPAY');

  -- Post balanced AP settlement journal if caller has finance.post_journal
  if (select private.has_permission('finance.post_journal')) then
    v_pay_code := case
      when v_method = 'cash' then '1000'
      when v_method = 'upi' then '1020'
      else '1010'
    end;
    select id into v_acct_ap from public.accounts where business_id = v_business_id and code = '2000' limit 1;
    select id into v_acct_pay from public.accounts where business_id = v_business_id and code = v_pay_code limit 1;
    if v_acct_ap is not null and v_acct_pay is not null then
      v_je_res := public.rpc_post_journal_entry(jsonb_build_object(
        'entry_date', v_pay_date,
        'source_type', 'supplier_payment',
        'source_id', v_inv_id,
        'reference_number', coalesce(nullif(v_ref, ''), v_pay_number),
        'narration', 'Supplier payment ' || v_pay_number,
        'lines', jsonb_build_array(
          jsonb_build_object('account_id', v_acct_ap, 'debit_amount', v_amount, 'credit_amount', 0, 'description', 'Settle AP ' || v_pay_number),
          jsonb_build_object('account_id', v_acct_pay, 'debit_amount', 0, 'credit_amount', v_amount, 'description', 'Paid via ' || v_method)
        ),
        'idempotency_key', 'je_spay_' || v_pay_number
      ));
      v_je_id := (v_je_res ->> 'journal_entry_id')::uuid;
    end if;
  end if;

  insert into public.supplier_payments (
    business_id, supplier_id, supplier_invoice_id, payment_number,
    payment_date, amount, payment_method, reference_number,
    bank_account_id, journal_entry_id, notes, idempotency_key, created_by
  )
  values (
    v_business_id, v_supplier_id, v_inv_id, v_pay_number,
    v_pay_date, v_amount, v_method, v_ref,
    v_bank_id, v_je_id, v_notes, v_idempotency_key, v_uid
  )
  returning id into v_pay_id;

  if v_bank_id is not null then
    insert into public.bank_transactions (
      business_id, bank_account_id, txn_date, direction, amount,
      reference_number, description, source_type, source_id
    )
    values (
      v_business_id, v_bank_id, v_pay_date, 'out', v_amount,
      coalesce(nullif(v_ref, ''), v_pay_number), 'Supplier payment ' || v_pay_number, 'supplier_payment', v_pay_id
    );
  end if;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'purchases', 'supplier_payment', 'supplier_payment', v_pay_id, 'info',
    jsonb_build_object('payment_number', v_pay_number, 'amount', v_amount, 'method', v_method, 'invoice_id', v_inv_id)
  );

  return jsonb_build_object(
    'duplicate', false,
    'payment_id', v_pay_id,
    'payment_number', v_pay_number,
    'journal_entry_id', v_je_id
  );
end;
$$;

revoke all on function public.rpc_record_supplier_payment(jsonb) from public, anon;
grant execute on function public.rpc_record_supplier_payment(jsonb) to authenticated;

-- 6. rpc_record_expense (GST split + balanced journal)
create or replace function public.rpc_record_expense(p_payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business_id uuid := (select private.current_business_id());
  v_location_id uuid;
  v_cat_id uuid := (p_payload ->> 'category_id')::uuid;
  v_exp_date date := coalesce(nullif(p_payload ->> 'expense_date', '')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_vendor text := coalesce(trim(p_payload ->> 'vendor_name'), '');
  v_supplier_id uuid := nullif(coalesce(p_payload ->> 'supplier_id', ''), '')::uuid;
  v_vendor_gstin text := coalesce(trim(p_payload ->> 'vendor_gstin'), '');
  v_inv_no text := coalesce(trim(p_payload ->> 'invoice_number'), '');
  v_taxable numeric(14,2) := round(coalesce((p_payload ->> 'taxable_amount')::numeric, 0), 2);
  v_gst_rate numeric(5,2) := round(coalesce((p_payload ->> 'gst_rate_percent')::numeric, 0), 2);
  v_is_interstate boolean := coalesce((p_payload ->> 'is_interstate')::boolean, false);
  v_method text := coalesce(nullif(p_payload ->> 'payment_method', ''), 'upi');
  v_itc text := coalesce(nullif(p_payload ->> 'itc_eligibility', ''), 'not_applicable');
  v_is_rec boolean := coalesce((p_payload ->> 'is_recurring')::boolean, false);
  v_rec_int text := coalesce(trim(p_payload ->> 'recurrence_interval'), '');
  v_desc text := coalesce(trim(p_payload ->> 'description'), '');
  v_idempotency_key text := nullif(trim(coalesce(p_payload ->> 'idempotency_key', '')), '');
  v_existing_id uuid;
  v_existing_num text;
  v_tax numeric(14,2);
  v_cgst numeric(14,2) := 0;
  v_sgst numeric(14,2) := 0;
  v_igst numeric(14,2) := 0;
  v_total numeric(14,2);
  v_exp_num text;
  v_exp_id uuid;
  v_cat_acct_id uuid;
  v_credit_code text;
  v_acct_credit uuid;
  v_acct_cgst uuid;
  v_acct_sgst uuid;
  v_acct_igst uuid;
  v_lines jsonb;
  v_je_res jsonb;
  v_je_id uuid;
begin
  if v_uid is null or v_business_id is null then
    raise exception 'Authentication required.';
  end if;
  if not ((select private.has_permission('finance.manage_expenses')) or (select private.has_permission('finance.post_journal'))) then
    raise exception 'Insufficient permission to record expenses.';
  end if;
  if v_taxable <= 0 then
    raise exception 'Expense amount must be greater than zero.';
  end if;

  if v_idempotency_key is not null then
    select id, expense_number into v_existing_id, v_existing_num
    from public.expenses
    where business_id = v_business_id and idempotency_key = v_idempotency_key
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('duplicate', true, 'expense_id', v_existing_id, 'expense_number', v_existing_num);
    end if;
  end if;

  select default_account_id into v_cat_acct_id
  from public.expense_categories
  where id = v_cat_id and business_id = v_business_id;

  if v_cat_acct_id is null then
    select id into v_cat_acct_id from public.accounts where business_id = v_business_id and code = '6090' limit 1;
  end if;

  v_tax := round(v_taxable * (v_gst_rate / 100.0), 2);
  if v_is_interstate then
    v_igst := v_tax;
  else
    v_cgst := round(v_tax / 2.0, 2);
    v_sgst := round(v_tax - v_cgst, 2);
  end if;
  v_total := round(v_taxable + v_tax, 2);

  v_location_id := nullif(coalesce(p_payload ->> 'location_id', ''), '')::uuid;
  if v_location_id is null then
    select id into v_location_id from public.locations
    where business_id = v_business_id and is_default = true limit 1;
  end if;

  v_exp_num := private.next_doc_number(v_business_id, 'exp', 'EXP');

  insert into public.expenses (
    business_id, location_id, expense_number, expense_date, category_id,
    vendor_name, supplier_id, vendor_gstin, invoice_number,
    taxable_amount, gst_rate_percent, cgst_amount, sgst_amount, igst_amount,
    tax_amount, total_amount, payment_method, payment_status,
    itc_eligibility, is_recurring, recurrence_interval, approval_status,
    description, idempotency_key, created_by
  )
  values (
    v_business_id, v_location_id, v_exp_num, v_exp_date, v_cat_id,
    v_vendor, v_supplier_id, v_vendor_gstin, v_inv_no,
    v_taxable, v_gst_rate, v_cgst, v_sgst, v_igst,
    v_tax, v_total, v_method,
    case when v_method = 'payable' then 'unpaid' else 'paid' end,
    v_itc, v_is_rec, v_rec_int, 'approved',
    v_desc, v_idempotency_key, v_uid
  )
  returning id into v_exp_id;

  v_credit_code := case
    when v_method = 'cash' then '1000'
    when v_method = 'upi' then '1020'
    when v_method = 'payable' then '2000'
    else '1010'
  end;
  select id into v_acct_credit from public.accounts where business_id = v_business_id and code = v_credit_code limit 1;

  if v_cat_acct_id is not null and v_acct_credit is not null then
    if v_itc = 'eligible' and v_tax > 0 then
      select id into v_acct_cgst from public.accounts where business_id = v_business_id and code = '1400' limit 1;
      select id into v_acct_sgst from public.accounts where business_id = v_business_id and code = '1401' limit 1;
      select id into v_acct_igst from public.accounts where business_id = v_business_id and code = '1402' limit 1;

      v_lines := jsonb_build_array(
        jsonb_build_object('account_id', v_cat_acct_id, 'debit_amount', v_taxable, 'credit_amount', 0, 'description', coalesce(nullif(v_desc, ''), v_exp_num))
      );
      if v_cgst > 0 and v_acct_cgst is not null then
        v_lines := v_lines || jsonb_build_object('account_id', v_acct_cgst, 'debit_amount', v_cgst, 'credit_amount', 0, 'description', 'Input CGST ' || v_exp_num);
      end if;
      if v_sgst > 0 and v_acct_sgst is not null then
        v_lines := v_lines || jsonb_build_object('account_id', v_acct_sgst, 'debit_amount', v_sgst, 'credit_amount', 0, 'description', 'Input SGST ' || v_exp_num);
      end if;
      if v_igst > 0 and v_acct_igst is not null then
        v_lines := v_lines || jsonb_build_object('account_id', v_acct_igst, 'debit_amount', v_igst, 'credit_amount', 0, 'description', 'Input IGST ' || v_exp_num);
      end if;
    else
      v_lines := jsonb_build_array(
        jsonb_build_object('account_id', v_cat_acct_id, 'debit_amount', v_total, 'credit_amount', 0, 'description', coalesce(nullif(v_desc, ''), v_exp_num))
      );
    end if;

    v_lines := v_lines || jsonb_build_object('account_id', v_acct_credit, 'debit_amount', 0, 'credit_amount', v_total, 'description', 'Paid via ' || v_method);

    v_je_res := public.rpc_post_journal_entry(jsonb_build_object(
      'location_id', v_location_id,
      'entry_date', v_exp_date,
      'source_type', 'expense',
      'source_id', v_exp_id,
      'reference_number', coalesce(nullif(v_inv_no, ''), v_exp_num),
      'narration', 'Expense ' || v_exp_num || case when length(v_vendor) > 0 then ' — ' || v_vendor else '' end,
      'lines', v_lines,
      'idempotency_key', 'je_exp_' || v_exp_id::text
    ));
    v_je_id := (v_je_res ->> 'journal_entry_id')::uuid;

    update public.expenses set journal_entry_id = v_je_id where id = v_exp_id;
  end if;

  insert into public.audit_logs (
    business_id, actor_user_id, module, action, entity_type, entity_id, severity, after_data
  )
  values (
    v_business_id, v_uid, 'finance', 'record_expense', 'expense', v_exp_id, 'info',
    jsonb_build_object('expense_number', v_exp_num, 'total_amount', v_total, 'method', v_method, 'itc', v_itc)
  );

  return jsonb_build_object(
    'duplicate', false,
    'expense_id', v_exp_id,
    'expense_number', v_exp_num,
    'total_amount', v_total,
    'journal_entry_id', v_je_id
  );
end;
$$;

revoke all on function public.rpc_record_expense(jsonb) from public, anon;
grant execute on function public.rpc_record_expense(jsonb) to authenticated;
