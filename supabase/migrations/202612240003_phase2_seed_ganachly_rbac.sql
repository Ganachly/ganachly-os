-- Phase 2 Migration 0003: Idempotent Ganachly Operational Baseline, 9 System Roles,
-- Granular Permissions, Feature Flags & Owner Bootstrap Invitation.
-- NO fake sales, orders, or customer data.

do $$
declare
  v_business_id uuid;
  v_location_id uuid;
  v_owner_role_id uuid;
begin
  -- 1. Business record
  insert into public.businesses (
    slug, name, legal_name, business_structure, city, state, state_code,
    country, currency, timezone, financial_year_start_month, domain, erp_subdomain
  )
  values (
    'ganachly', 'Ganachly', 'Ganachly', 'Sole Proprietorship', 'Faridabad', 'Haryana', '06',
    'India', 'INR', 'Asia/Kolkata', 4, 'ganachly.in', 'os.ganachly.in'
  )
  on conflict (slug) do nothing;

  select id into v_business_id from public.businesses where slug = 'ganachly';

  -- 2. Default location
  insert into public.locations (
    business_id, code, name, location_type, city, state, state_code, is_default
  )
  values (
    v_business_id, 'FBD-MAIN', 'Faridabad Bakery & Counter', 'bakery', 'Faridabad', 'Haryana', '06', true
  )
  on conflict (business_id, code) do nothing;

  select id into v_location_id from public.locations where business_id = v_business_id and code = 'FBD-MAIN';

  -- 3. Default business settings
  insert into public.business_settings (
    business_id, allow_negative_stock, default_gst_state_code,
    invoice_prefix, order_prefix, po_prefix, grn_prefix,
    session_timeout_minutes, require_mfa_for_admins
  )
  values (
    v_business_id, false, '06',
    'GAN', 'ORD', 'PO', 'GRN',
    480, false
  )
  on conflict (business_id) do nothing;

  -- 4. Granular permissions catalog across all 21 modules
  insert into public.permissions (code, module, action, description, is_sensitive) values
    ('dashboard.view', 'dashboard', 'view', 'View business dashboard', false),
    ('orders.view', 'orders', 'view', 'View customer orders', false),
    ('orders.create', 'orders', 'create', 'Create new orders', false),
    ('orders.edit', 'orders', 'edit', 'Edit existing orders', false),
    ('orders.cancel', 'orders', 'cancel', 'Cancel orders', true),
    ('orders.refund', 'orders', 'refund', 'Issue order refunds', true),
    ('pos.view', 'pos', 'view', 'Access POS terminal and sales history', false),
    ('pos.sell', 'pos', 'sell', 'Complete POS billing transactions', false),
    ('pos.refund', 'pos', 'refund', 'Process POS refunds', true),
    ('pos.shift_manage', 'pos', 'shift_manage', 'Open, close and reconcile cash shifts', false),
    ('products.view', 'products', 'view', 'View product catalogue and pricing', false),
    ('products.manage', 'products', 'manage', 'Create and edit products, variants and prices', false),
    ('customers.view', 'customers', 'view', 'View customer directory and order history', false),
    ('customers.manage', 'customers', 'manage', 'Create and edit customers and loyalty', false),
    ('customers.export', 'customers', 'export', 'Export customer records', true),
    ('inventory.view', 'inventory', 'view', 'View inventory items, batches and movements', false),
    ('inventory.receive', 'inventory', 'receive', 'Receive stock into inventory', false),
    ('inventory.issue', 'inventory', 'issue', 'Issue or transfer stock', false),
    ('inventory.adjust', 'inventory', 'adjust', 'Perform stock counts and adjustments', true),
    ('recipes.view', 'recipes', 'view', 'View recipes and costing', false),
    ('recipes.manage', 'recipes', 'manage', 'Create and version recipes', false),
    ('recipes.cost_override', 'recipes', 'cost_override', 'Override calculated recipe costs with audit reason', true),
    ('production.view', 'production', 'view', 'View production plans, tasks and batches', false),
    ('production.plan', 'production', 'plan', 'Create and schedule production plans', false),
    ('production.execute', 'production', 'execute', 'Execute assigned kitchen batches and log usage', false),
    ('production.qc', 'production', 'qc', 'Perform quality checks and wastage approval', false),
    ('purchases.view', 'purchases', 'view', 'View suppliers, POs, GRNs and invoices', false),
    ('purchases.create', 'purchases', 'create', 'Create requisitions and purchase orders', false),
    ('purchases.approve', 'purchases', 'approve', 'Approve purchase orders', true),
    ('purchases.receive', 'purchases', 'receive', 'Receive supplier goods (GRN)', false),
    ('finance.view', 'finance', 'view', 'View accounts, transactions and expenses', true),
    ('finance.post_journal', 'finance', 'post_journal', 'Post and reverse double-entry journals', true),
    ('finance.manage_expenses', 'finance', 'manage_expenses', 'Record and approve operating expenses', true),
    ('finance.reports', 'finance', 'reports', 'View P&L, Balance Sheet and Cash Flow statements', true),
    ('gst.view', 'gst', 'view', 'View GST registers and working summaries', true),
    ('gst.manage_rates', 'gst', 'manage_rates', 'Configure effective-dated GST rates and HSN/SAC', true),
    ('gst.export', 'gst', 'export', 'Export GST working reports for accountant review', true),
    ('events.view', 'events', 'view', 'View exhibitions and stall events', false),
    ('events.manage', 'events', 'manage', 'Create events, transfer stock and record stall sales', false),
    ('events.settle', 'events', 'settle', 'Settle and reconcile event profitability', true),
    ('employees.view', 'employees', 'view', 'View employee directory, shifts and attendance', false),
    ('employees.manage', 'employees', 'manage', 'Manage employees, shifts and tasks', true),
    ('employees.payroll_view', 'employees', 'payroll_view', 'View and manage restricted salary and payroll data', true),
    ('assets.view', 'assets', 'view', 'View equipment and asset register', false),
    ('assets.manage', 'assets', 'manage', 'Manage assets, maintenance and depreciation', true),
    ('marketing.view', 'marketing', 'view', 'View campaigns and coupons', false),
    ('marketing.manage', 'marketing', 'manage', 'Create and manage campaigns and coupons', false),
    ('reports.view', 'reports', 'view', 'View operational and analytical reports', false),
    ('reports.export', 'reports', 'export', 'Export reports to CSV, Excel or PDF', true),
    ('ai_assistant.view', 'ai_assistant', 'view', 'Access AI Business Assistant', false),
    ('ai_assistant.query', 'ai_assistant', 'query', 'Ask read-only questions via Gemini AI', false),
    ('documents.view', 'documents', 'view', 'View authorized documents via signed URLs', false),
    ('documents.upload', 'documents', 'upload', 'Upload documents to private storage', false),
    ('documents.delete', 'documents', 'delete', 'Archive or remove uploaded documents', true),
    ('notifications.view', 'notifications', 'view', 'View internal alerts and reminders', false),
    ('settings.view', 'settings', 'view', 'View business settings and integration status', false),
    ('settings.manage', 'settings', 'manage', 'Modify business settings, tax defaults and feature flags', true),
    ('users.view', 'users', 'view', 'View staff accounts and invitations', true),
    ('users.manage', 'users', 'manage', 'Create, update and deactivate staff accounts', true),
    ('roles.view', 'roles', 'view', 'View roles and permission matrix', true),
    ('roles.manage', 'roles', 'manage', 'Create custom roles and edit permissions', true),
    ('audit_logs.view', 'audit_logs', 'view', 'Inspect immutable security and financial audit logs', true)
  on conflict (code) do nothing;

  -- 5. All 9 built-in system roles
  insert into public.roles (business_id, code, name, description, is_system) values
    (v_business_id, 'owner', 'Owner / Super Admin', 'Full unrestricted access across all modules, finance, security and users.', true),
    (v_business_id, 'business_manager', 'Business Manager', 'Daily operations, orders, inventory, production, events, staff and reports.', true),
    (v_business_id, 'accountant', 'Accountant', 'Finance, double-entry journals, expenses, purchases, GST and financial reports.', true),
    (v_business_id, 'inventory_manager', 'Inventory Manager', 'Raw materials, batches, FEFO movements, adjustments and goods receiving.', true),
    (v_business_id, 'production_manager', 'Production Manager', 'Recipes, costing, production planning, batches, QC and wastage.', true),
    (v_business_id, 'kitchen_staff', 'Kitchen Staff', 'Assigned production tasks, batch execution and basic recipes (no finance).', true),
    (v_business_id, 'sales_pos_staff', 'Sales / POS Staff', 'Counter POS billing, orders, customers and cash shifts (no accounting edits).', true),
    (v_business_id, 'event_staff', 'Event Staff', 'Assigned event stall POS, orders and event stock handling.', true),
    (v_business_id, 'readonly_auditor', 'Read-only Auditor', 'Read-only inspection of reports, finance, GST and immutable audit logs.', true)
  on conflict (business_id, code) do nothing;

  -- 6. Role-to-permission matrix
  -- owner gets every permission
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  cross join public.permissions p
  where r.business_id = v_business_id and r.code = 'owner'
  on conflict do nothing;

  -- business_manager
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'dashboard.view',
    'orders.view','orders.create','orders.edit','orders.cancel','orders.refund',
    'pos.view','pos.sell','pos.refund','pos.shift_manage',
    'products.view','products.manage',
    'customers.view','customers.manage','customers.export',
    'inventory.view','inventory.receive','inventory.issue','inventory.adjust',
    'recipes.view','recipes.manage',
    'production.view','production.plan','production.execute','production.qc',
    'purchases.view','purchases.create','purchases.approve','purchases.receive',
    'finance.view','finance.manage_expenses',
    'gst.view',
    'events.view','events.manage','events.settle',
    'employees.view','employees.manage',
    'assets.view','assets.manage',
    'marketing.view','marketing.manage',
    'reports.view','reports.export',
    'ai_assistant.view','ai_assistant.query',
    'documents.view','documents.upload',
    'notifications.view',
    'settings.view','users.view','roles.view'
  ])
  where r.business_id = v_business_id and r.code = 'business_manager'
  on conflict do nothing;

  -- accountant
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'dashboard.view','orders.view','pos.view','products.view','customers.view',
    'inventory.view','purchases.view',
    'finance.view','finance.post_journal','finance.manage_expenses','finance.reports',
    'gst.view','gst.manage_rates','gst.export',
    'events.view','assets.view',
    'reports.view','reports.export',
    'ai_assistant.view','ai_assistant.query',
    'documents.view','documents.upload',
    'notifications.view','audit_logs.view'
  ])
  where r.business_id = v_business_id and r.code = 'accountant'
  on conflict do nothing;

  -- inventory_manager
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'dashboard.view','products.view',
    'inventory.view','inventory.receive','inventory.issue','inventory.adjust',
    'recipes.view','production.view',
    'purchases.view','purchases.create','purchases.receive',
    'events.view','documents.view','documents.upload',
    'notifications.view','reports.view'
  ])
  where r.business_id = v_business_id and r.code = 'inventory_manager'
  on conflict do nothing;

  -- production_manager
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'dashboard.view','orders.view','products.view',
    'inventory.view','inventory.issue',
    'recipes.view','recipes.manage',
    'production.view','production.plan','production.execute','production.qc',
    'employees.view','assets.view','notifications.view','reports.view'
  ])
  where r.business_id = v_business_id and r.code = 'production_manager'
  on conflict do nothing;

  -- kitchen_staff (strictly no finance, GST, audit, settings, or payroll)
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'recipes.view','production.view','production.execute','notifications.view'
  ])
  where r.business_id = v_business_id and r.code = 'kitchen_staff'
  on conflict do nothing;

  -- sales_pos_staff (no historical accounting edits, no settings/users/audit)
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'dashboard.view',
    'orders.view','orders.create','orders.edit',
    'pos.view','pos.sell','pos.shift_manage',
    'products.view','customers.view','customers.manage',
    'notifications.view'
  ])
  where r.business_id = v_business_id and r.code = 'sales_pos_staff'
  on conflict do nothing;

  -- event_staff
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'pos.view','pos.sell','orders.view','orders.create',
    'products.view','events.view','notifications.view'
  ])
  where r.business_id = v_business_id and r.code = 'event_staff'
  on conflict do nothing;

  -- readonly_auditor
  insert into public.role_permissions (role_id, permission_id, business_id)
  select r.id, p.id, v_business_id
  from public.roles r
  join public.permissions p on p.code = any(array[
    'dashboard.view','orders.view','pos.view','products.view','customers.view',
    'inventory.view','recipes.view','production.view','purchases.view',
    'finance.view','finance.reports','gst.view','events.view',
    'employees.view','assets.view','marketing.view','reports.view',
    'documents.view','audit_logs.view'
  ])
  where r.business_id = v_business_id and r.code = 'readonly_auditor'
  on conflict do nothing;

  -- 7. Default module feature flags
  insert into public.feature_flags (business_id, flag_key, is_enabled, description) values
    (v_business_id, 'orders', true, 'Order management module'),
    (v_business_id, 'pos', true, 'Counter & event POS billing'),
    (v_business_id, 'products', true, 'Product catalogue & pricing'),
    (v_business_id, 'customers', true, 'Customer CRM & loyalty'),
    (v_business_id, 'inventory', true, 'Inventory ledger & batches'),
    (v_business_id, 'recipes', true, 'Recipes & costing'),
    (v_business_id, 'production', true, 'Production & kitchen planning'),
    (v_business_id, 'purchases', true, 'Suppliers, POs & GRN'),
    (v_business_id, 'finance', true, 'Double-entry accounting & expenses'),
    (v_business_id, 'gst', true, 'Indian GST working registers'),
    (v_business_id, 'events', true, 'Exhibition & stall management'),
    (v_business_id, 'employees', true, 'Staff attendance & payroll'),
    (v_business_id, 'assets', true, 'Equipment & maintenance'),
    (v_business_id, 'marketing', true, 'Campaigns & coupons'),
    (v_business_id, 'reports', true, 'Reports & analytics'),
    (v_business_id, 'ai_assistant', true, 'Google Gemini read-only AI assistant'),
    (v_business_id, 'documents', true, 'Private document vault'),
    (v_business_id, 'notifications', true, 'Internal notifications & reminders')
  on conflict (business_id, flag_key) do nothing;

  -- 8. Pre-authorized Owner bootstrap invitation for hardikkush987@gmail.com
  select id into v_owner_role_id
  from public.roles
  where business_id = v_business_id and code = 'owner';

  if not exists (
    select 1 from public.profiles where business_id = v_business_id and lower(email) = 'hardikkush987@gmail.com'
  ) then
    insert into public.invitations (
      business_id, email, full_name, role_id, location_id, status, expires_at
    )
    values (
      v_business_id, 'hardikkush987@gmail.com', 'Hardik Kush (Owner)',
      v_owner_role_id, v_location_id, 'pending', now() + interval '90 days'
    )
    on conflict do nothing;
  end if;
end $$;
