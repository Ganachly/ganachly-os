-- Phase 5 Migration 0013: Idempotent Seed of Chart of Accounts, Expense Categories,
-- Default Cash/Bank Accounts & Configurable Indian GST Slabs.
-- ZERO fake suppliers, POs, GRNs, invoices, journals, or expenses.

do $$
declare
  v_business_id uuid;
  v_cash_acct uuid;
  v_bank_acct uuid;
begin
  select id into v_business_id from public.businesses where slug = 'ganachly' limit 1;
  if v_business_id is null then
    raise exception 'Ganachly business record not found. Run Phase 2 seed first.';
  end if;

  -- 1. 31 Starter Chart of Accounts (1000–6095)
  insert into public.accounts (business_id, code, name, account_type, account_subtype, normal_balance, is_system, description) values
    (v_business_id, '1000', 'Cash on Hand', 'asset', 'cash', 'debit', true, 'Bakery counter & petty cash'),
    (v_business_id, '1010', 'Bank Account — Primary', 'asset', 'bank', 'debit', true, 'Primary business bank account'),
    (v_business_id, '1020', 'UPI / Payment Gateway Clearing', 'asset', 'bank', 'debit', true, 'UPI QR and online payment settlements'),
    (v_business_id, '1100', 'Accounts Receivable', 'asset', 'receivable', 'debit', true, 'Customer pending balances'),
    (v_business_id, '1200', 'Inventory — Raw Materials & Goods', 'asset', 'inventory', 'debit', true, 'Bakery ingredients, packaging & finished goods'),
    (v_business_id, '1400', 'Input CGST Receivable', 'tax', 'input_gst', 'debit', true, 'Eligible CGST input tax credit'),
    (v_business_id, '1401', 'Input SGST Receivable', 'tax', 'input_gst', 'debit', true, 'Eligible SGST input tax credit'),
    (v_business_id, '1402', 'Input IGST Receivable', 'tax', 'input_gst', 'debit', true, 'Eligible IGST input tax credit'),
    (v_business_id, '2000', 'Accounts Payable — Suppliers', 'liability', 'payable', 'credit', true, 'Unpaid supplier invoices & bills'),
    (v_business_id, '2100', 'Customer Advances', 'liability', 'advance', 'credit', true, 'Advance payments for upcoming custom orders'),
    (v_business_id, '2200', 'Output CGST Payable', 'tax', 'output_gst', 'credit', true, 'Output CGST collected on sales'),
    (v_business_id, '2201', 'Output SGST Payable', 'tax', 'output_gst', 'credit', true, 'Output SGST collected on sales'),
    (v_business_id, '2202', 'Output IGST Payable', 'tax', 'output_gst', 'credit', true, 'Output IGST collected on inter-state sales'),
    (v_business_id, '3000', 'Owner''s Capital', 'equity', 'capital', 'credit', true, 'Proprietor capital contribution'),
    (v_business_id, '3100', 'Owner''s Drawings', 'equity', 'drawings', 'debit', true, 'Proprietor withdrawals'),
    (v_business_id, '3200', 'Retained Earnings', 'equity', 'retained', 'credit', true, 'Accumulated profits'),
    (v_business_id, '4000', 'Bakery & Counter Sales', 'revenue', 'sales', 'credit', true, 'Walk-in, POS and standard bakery sales'),
    (v_business_id, '4010', 'Custom & Event Sales', 'revenue', 'sales', 'credit', true, 'Custom cakes, exhibitions and stalls'),
    (v_business_id, '4100', 'Other Income', 'other_income', 'other', 'credit', true, 'Miscellaneous non-core income'),
    (v_business_id, '5000', 'Cost of Goods Sold (COGS)', 'cogs', 'cogs', 'debit', true, 'Direct production & sold goods cost'),
    (v_business_id, '6000', 'Rent', 'expense', 'operating', 'debit', true, 'Kitchen / shop rent'),
    (v_business_id, '6010', 'Electricity & Utilities', 'expense', 'operating', 'debit', true, 'Power, water and gas'),
    (v_business_id, '6020', 'Internet & Communication', 'expense', 'operating', 'debit', true, 'Broadband, mobile and software'),
    (v_business_id, '6030', 'Packaging & Consumables Expense', 'expense', 'operating', 'debit', true, 'Non-inventoried packaging & cleaning'),
    (v_business_id, '6040', 'Salaries & Wages', 'expense', 'operating', 'debit', true, 'Staff payroll and helper wages'),
    (v_business_id, '6050', 'Transport & Delivery', 'expense', 'operating', 'debit', true, 'Logistics, fuel and delivery charges'),
    (v_business_id, '6060', 'Marketing & Promotions', 'expense', 'operating', 'debit', true, 'Ads, shoots, influencers and printing'),
    (v_business_id, '6070', 'Repairs & Maintenance', 'expense', 'operating', 'debit', true, 'Oven, chiller and shop upkeep'),
    (v_business_id, '6080', 'Event & Stall Fees', 'expense', 'operating', 'debit', true, 'Exhibition stall rentals and setup'),
    (v_business_id, '6090', 'Miscellaneous Operating Expenses', 'expense', 'operating', 'debit', true, 'Other general business expenses'),
    (v_business_id, '6095', 'Direct Kitchen Supplies', 'expense', 'operating', 'debit', true, 'Minor direct raw material cash buys')
  on conflict (business_id, code) do nothing;

  -- 2. 12 Starter Expense Categories mapped to default COA accounts
  insert into public.expense_categories (business_id, name, slug, default_account_id, description, sort_order)
  select v_business_id, v.name, v.slug, a.id, v.descr, v.ord
  from (values
    ('Rent', 'rent', '6000', 'Kitchen or retail space rent', 10),
    ('Electricity', 'electricity', '6010', 'Power, water, gas and generator fuel', 20),
    ('Internet & Software', 'internet', '6020', 'Broadband, phone and SaaS tools', 30),
    ('Raw Materials (Direct)', 'raw-materials', '6095', 'Minor ad-hoc raw material purchases not via PO', 40),
    ('Packaging', 'packaging', '6030', 'Boxes, bags, stickers and ribbons', 50),
    ('Salaries & Wages', 'salaries', '6040', 'Staff salaries and casual labour', 60),
    ('Transportation', 'transportation', '6050', 'Delivery, fuel and freight', 70),
    ('Marketing', 'marketing', '6060', 'Instagram ads, photography and promotions', 80),
    ('Repairs & Maintenance', 'repairs', '6070', 'Oven, mixer and refrigerator servicing', 90),
    ('Equipment & Tools', 'equipment', '6070', 'Smallwares and baking utensils', 100),
    ('Event Fees', 'event-fees', '6080', 'Exhibition stall rent and setup fees', 110),
    ('Miscellaneous', 'miscellaneous', '6090', 'Other routine operating expenses', 120)
  ) as v(name, slug, acct_code, descr, ord)
  join public.accounts a on a.business_id = v_business_id and a.code = v.acct_code
  on conflict (business_id, slug) do nothing;

  -- 3. Default Cash & Bank/UPI Accounts (opening_balance = 0)
  select id into v_cash_acct from public.accounts where business_id = v_business_id and code = '1000' limit 1;
  select id into v_bank_acct from public.accounts where business_id = v_business_id and code = '1010' limit 1;

  insert into public.bank_accounts (business_id, account_name, account_kind, ledger_account_id, opening_balance, is_default)
  values
    (v_business_id, 'Counter Cash Drawer', 'cash', v_cash_acct, 0, true),
    (v_business_id, 'Primary Business Bank / UPI', 'bank', v_bank_acct, 0, false)
  on conflict (business_id, account_name) do nothing;

  -- 4. 5 Configurable Indian GST Slabs (effective FY 2026-27; verify HSN/SAC with CA)
  if not exists (select 1 from public.tax_rates where business_id = v_business_id) then
    insert into public.tax_rates (business_id, name, hsn_sac_code, rate_percent, supply_category, effective_from, is_default, notes) values
      (v_business_id, 'GST 0% (Exempt / Nil)', '', 0.00, 'goods', '2026-04-01', false, 'Verify applicable exemption with CA'),
      (v_business_id, 'GST 5% (Standard Bakery/Food)', '1905', 5.00, 'goods', '2026-04-01', true, 'Configure per HSN/SAC after CA review'),
      (v_business_id, 'GST 12% (Prepared Foods)', '1905', 12.00, 'goods', '2026-04-01', false, 'Effective-dated configurable slab'),
      (v_business_id, 'GST 18% (Standard Goods/Services)', '1905', 18.00, 'goods', '2026-04-01', false, 'Chocolates, cakes & services — verify HSN'),
      (v_business_id, 'GST 28% (Special Slab)', '', 28.00, 'goods', '2026-04-01', false, 'Verify applicability before assigning');
  end if;
end $$;
