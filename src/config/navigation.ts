export type NavGroupId =
  | "overview"
  | "sales"
  | "operations"
  | "finance"
  | "growth"
  | "system";

export type NavIconName =
  | "layout-dashboard"
  | "shopping-bag"
  | "store"
  | "cake-slice"
  | "users"
  | "boxes"
  | "book-open"
  | "chef-hat"
  | "truck"
  | "indian-rupee"
  | "receipt"
  | "calendar-days"
  | "user-cog"
  | "wrench"
  | "megaphone"
  | "bar-chart-3"
  | "sparkles"
  | "file-text"
  | "bell"
  | "settings"
  | "shield-check";

export interface NavSubItem {
  title: string;
  href: string;
  description: string;
}

export interface NavItem {
  id: string;
  title: string;
  href: string;
  icon: NavIconName;
  group: NavGroupId;
  permission: string;
  phase: number;
  description: string;
  children?: NavSubItem[];
}

export interface NavGroup {
  id: NavGroupId;
  label: string;
}

export const NAV_GROUPS: readonly NavGroup[] = [
  { id: "overview", label: "Overview" },
  { id: "sales", label: "Sales & Counter" },
  { id: "operations", label: "Bakery Operations" },
  { id: "finance", label: "Purchasing & Finance" },
  { id: "growth", label: "Events, People & Growth" },
  { id: "system", label: "Administration" },
] as const;

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard",
    icon: "layout-dashboard",
    group: "overview",
    permission: "dashboard.view",
    phase: 7,
    description: "Live bakery KPIs, module readiness, and operational alerts.",
  },
  {
    id: "orders",
    title: "Orders",
    href: "/orders",
    icon: "shopping-bag",
    group: "sales",
    permission: "orders.view",
    phase: 3,
    description: "Custom, WhatsApp, website, phone, and walk-in orders.",
    children: [
      { title: "All Orders", href: "/orders", description: "Order queue & tracking" },
      { title: "New Order", href: "/orders/new", description: "Create customer order" },
      { title: "Calendar", href: "/orders/calendar", description: "Pickup & delivery schedule" },
      { title: "Returns", href: "/orders/returns", description: "Returns & refunds" },
      { title: "Analytics", href: "/orders/analytics", description: "Channel & order insights" },
    ],
  },
  {
    id: "pos",
    title: "POS & Billing",
    href: "/pos",
    icon: "store",
    group: "sales",
    permission: "pos.view",
    phase: 3,
    description: "Fast counter & exhibition billing with offline sync queue.",
    children: [
      { title: "Terminal", href: "/pos", description: "Fast touch POS" },
      { title: "Transactions", href: "/pos/transactions", description: "Sales history" },
      { title: "Shifts", href: "/pos/shifts", description: "Cash drawer & shift close" },
      { title: "Refunds", href: "/pos/refunds", description: "POS refunds" },
    ],
  },
  {
    id: "products",
    title: "Products",
    href: "/products",
    icon: "cake-slice",
    group: "sales",
    permission: "products.view",
    phase: 3,
    description: "Eggless bakery catalogue, variants, bundles, and pricing.",
    children: [
      { title: "Catalogue", href: "/products", description: "All products & SKUs" },
      { title: "Categories", href: "/products/categories", description: "Product categories" },
      { title: "Pricing", href: "/products/pricing", description: "Historical prices & taxes" },
    ],
  },
  {
    id: "customers",
    title: "Customers",
    href: "/customers",
    icon: "users",
    group: "sales",
    permission: "customers.view",
    phase: 3,
    description: "CRM profiles, repeat orders, loyalty, and feedback.",
    children: [
      { title: "Directory", href: "/customers", description: "Customer profiles" },
      { title: "Loyalty", href: "/customers/loyalty", description: "Points & rewards" },
      { title: "Feedback", href: "/customers/feedback", description: "Reviews & ratings" },
    ],
  },
  {
    id: "inventory",
    title: "Inventory",
    href: "/inventory",
    icon: "boxes",
    group: "operations",
    permission: "inventory.view",
    phase: 4,
    description: "Batch/FEFO stock ledger for raw materials and finished goods.",
    children: [
      { title: "Overview", href: "/inventory", description: "Stock summary" },
      { title: "Items", href: "/inventory/items", description: "All stock items" },
      { title: "Categories", href: "/inventory/categories", description: "Material groups" },
      { title: "Batches", href: "/inventory/batches", description: "Batch & expiry tracking" },
      { title: "Movements", href: "/inventory/movements", description: "Immutable ledger" },
      { title: "Adjustments", href: "/inventory/adjustments", description: "Stock counts & adjustments" },
      { title: "Expiry", href: "/inventory/expiry", description: "Near-expiry watch" },
      { title: "Reports", href: "/inventory/reports", description: "Valuation & wastage" },
    ],
  },
  {
    id: "recipes",
    title: "Recipes",
    href: "/recipes",
    icon: "book-open",
    group: "operations",
    permission: "recipes.view",
    phase: 4,
    description: "Versioned recipes, proportional scaling, and costing.",
    children: [
      { title: "All Recipes", href: "/recipes", description: "Recipe library" },
      { title: "New Recipe", href: "/recipes/new", description: "Create recipe" },
      { title: "Costing", href: "/recipes/costing", description: "Batch & unit margins" },
      { title: "Versions", href: "/recipes/versions", description: "Historical revisions" },
    ],
  },
  {
    id: "production",
    title: "Production",
    href: "/production",
    icon: "chef-hat",
    group: "operations",
    permission: "production.view",
    phase: 4,
    description: "Kitchen planning, batches, consumption, QC, and wastage.",
    children: [
      { title: "Overview", href: "/production", description: "Kitchen status" },
      { title: "Planning", href: "/production/planning", description: "Daily production plan" },
      { title: "Batches", href: "/production/batches", description: "Active & past batches" },
      { title: "Tasks", href: "/production/tasks", description: "Staff assignments" },
      { title: "Quality", href: "/production/quality", description: "QC checks" },
      { title: "Wastage", href: "/production/wastage", description: "Rejected & wasted units" },
    ],
  },
  {
    id: "purchases",
    title: "Purchases",
    href: "/purchases",
    icon: "truck",
    group: "finance",
    permission: "purchases.view",
    phase: 5,
    description: "Suppliers, purchase orders, GRN receiving, and invoices.",
    children: [
      { title: "Overview", href: "/purchases", description: "Procurement summary" },
      { title: "Purchase Orders", href: "/purchases/orders", description: "PO lifecycle" },
      { title: "Receiving (GRN)", href: "/purchases/receiving", description: "Goods receipt notes" },
      { title: "Suppliers", href: "/purchases/suppliers", description: "Vendor directory" },
      { title: "Invoices", href: "/purchases/invoices", description: "Supplier bills" },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    href: "/finance",
    icon: "indian-rupee",
    group: "finance",
    permission: "finance.view",
    phase: 5,
    description: "Double-entry accounting, expenses, P&L, and balance sheet.",
    children: [
      { title: "Overview", href: "/finance", description: "Financial summary" },
      { title: "Accounts", href: "/finance/accounts", description: "Chart of accounts" },
      { title: "Transactions", href: "/finance/transactions", description: "General ledger" },
      { title: "Expenses", href: "/finance/expenses", description: "Expense register" },
      { title: "Income", href: "/finance/income", description: "Income register" },
      { title: "Payments", href: "/finance/payments", description: "Cash, UPI & bank" },
      { title: "Receivables", href: "/finance/receivables", description: "Customer balances" },
      { title: "Payables", href: "/finance/payables", description: "Supplier dues" },
      { title: "Journals", href: "/finance/journals", description: "Double-entry journals" },
      { title: "Reports", href: "/finance/reports", description: "Financial reports" },
      { title: "Profit & Loss", href: "/finance/profit-loss", description: "Income statement" },
      { title: "Balance Sheet", href: "/finance/balance-sheet", description: "Assets & liabilities" },
      { title: "Cash Flow", href: "/finance/cash-flow", description: "Cash movement" },
    ],
  },
  {
    id: "gst",
    title: "GST",
    href: "/gst",
    icon: "receipt",
    group: "finance",
    permission: "gst.view",
    phase: 5,
    description: "Indian GST registers, ITC, GSTR-1/3B working reports.",
    children: [
      { title: "Overview", href: "/gst", description: "GST summary" },
      { title: "Sales Register", href: "/gst/sales-register", description: "Output supplies" },
      { title: "Purchase Register", href: "/gst/purchase-register", description: "Inward supplies" },
      { title: "Input Tax Credit", href: "/gst/input-tax-credit", description: "ITC eligibility" },
      { title: "Output Tax", href: "/gst/output-tax", description: "CGST/SGST/IGST liability" },
      { title: "GSTR-1 Working", href: "/gst/gstr1", description: "Accountant export" },
      { title: "GSTR-3B Working", href: "/gst/gstr3b", description: "Return summary" },
      { title: "Reconciliation", href: "/gst/reconciliation", description: "Tax reconciliation" },
    ],
  },
  {
    id: "events",
    title: "Events & Stalls",
    href: "/events",
    icon: "calendar-days",
    group: "growth",
    permission: "events.view",
    phase: 6,
    description: "Exhibition stalls, stock transfers, settlement & profit.",
    children: [
      { title: "All Events", href: "/events", description: "Exhibitions & pop-ups" },
      { title: "New Event", href: "/events/new", description: "Plan stall event" },
      { title: "Inventory", href: "/events/inventory", description: "Stall transfers" },
      { title: "Settlement", href: "/events/settlement", description: "Closing reconciliation" },
      { title: "Profitability", href: "/events/profitability", description: "Event P&L" },
    ],
  },
  {
    id: "employees",
    title: "Employees",
    href: "/employees",
    icon: "user-cog",
    group: "growth",
    permission: "employees.view",
    phase: 6,
    description: "Staff directory, attendance, shifts, tasks, and payroll.",
    children: [
      { title: "Directory", href: "/employees", description: "Team members" },
      { title: "Attendance", href: "/employees/attendance", description: "Daily attendance" },
      { title: "Shifts", href: "/employees/shifts", description: "Shift roster" },
      { title: "Payroll", href: "/employees/payroll", description: "Restricted salary records" },
      { title: "Tasks", href: "/employees/tasks", description: "Assigned duties" },
    ],
  },
  {
    id: "assets",
    title: "Assets",
    href: "/assets",
    icon: "wrench",
    group: "growth",
    permission: "assets.view",
    phase: 6,
    description: "Ovens, mixers, freezers, POS devices, maintenance & depreciation.",
    children: [
      { title: "Register", href: "/assets", description: "Equipment list" },
      { title: "Maintenance", href: "/assets/maintenance", description: "Service schedules" },
      { title: "Depreciation", href: "/assets/depreciation", description: "Asset valuation" },
    ],
  },
  {
    id: "marketing",
    title: "Marketing",
    href: "/marketing",
    icon: "megaphone",
    group: "growth",
    permission: "marketing.view",
    phase: 7,
    description: "Seasonal campaigns, coupons, referrals, and ROI tracking.",
    children: [
      { title: "Overview", href: "/marketing", description: "Promotion summary" },
      { title: "Campaigns", href: "/marketing/campaigns", description: "Campaign tracking" },
      { title: "Coupons", href: "/marketing/coupons", description: "Discount codes" },
      { title: "Analytics", href: "/marketing/analytics", description: "Return on spend" },
    ],
  },
  {
    id: "reports",
    title: "Reports",
    href: "/reports",
    icon: "bar-chart-3",
    group: "growth",
    permission: "reports.view",
    phase: 7,
    description: "Business intelligence, exports, and comparative analytics.",
    children: [
      { title: "All Reports", href: "/reports", description: "Report hub" },
      { title: "Sales", href: "/reports/sales", description: "Revenue trends" },
      { title: "Products", href: "/reports/products", description: "Product margins" },
      { title: "Inventory", href: "/reports/inventory", description: "Stock movement" },
      { title: "Production", href: "/reports/production", description: "Yield & efficiency" },
      { title: "Finance", href: "/reports/finance", description: "Financial summaries" },
      { title: "Customers", href: "/reports/customers", description: "LTV & retention" },
      { title: "Events", href: "/reports/events", description: "Stall performance" },
    ],
  },
  {
    id: "ai-assistant",
    title: "AI Assistant",
    href: "/ai-assistant",
    icon: "sparkles",
    group: "system",
    permission: "ai_assistant.view",
    phase: 7,
    description: "Read-only Google Gemini insights on authorised business data.",
  },
  {
    id: "documents",
    title: "Documents",
    href: "/documents",
    icon: "file-text",
    group: "system",
    permission: "documents.view",
    phase: 7,
    description: "Private invoices, FSSAI, GST, warranty, and event documents.",
  },
  {
    id: "notifications",
    title: "Notifications",
    href: "/notifications",
    icon: "bell",
    group: "system",
    permission: "notifications.view",
    phase: 7,
    description: "Operational alerts, reminders, and notification preferences.",
  },
  {
    id: "settings",
    title: "Settings",
    href: "/settings",
    icon: "settings",
    group: "system",
    permission: "settings.view",
    phase: 2,
    description: "Business profile, users, roles, tax rules, and integrations.",
    children: [
      { title: "Overview", href: "/settings", description: "Configuration hub" },
      { title: "Business", href: "/settings/business", description: "Profile & branding" },
      { title: "Users", href: "/settings/users", description: "Staff accounts" },
      { title: "Roles", href: "/settings/roles", description: "RBAC permissions" },
      { title: "Tax (GST)", href: "/settings/tax", description: "GST rates & HSN" },
      { title: "Integrations", href: "/settings/integrations", description: "Supabase & Gemini" },
      { title: "Security", href: "/settings/security", description: "Auth, MFA & sessions" },
    ],
  },
  {
    id: "audit-logs",
    title: "Audit Logs",
    href: "/audit-logs",
    icon: "shield-check",
    group: "system",
    permission: "audit_logs.view",
    phase: 2,
    description: "Immutable record of security, financial, and operational actions.",
  },
] as const;

export interface BreadcrumbItem {
  label: string;
  href: string;
}

function titleCaseSegment(segment: string): string {
  if (segment === "pos") return "POS";
  if (segment === "gst") return "GST";
  if (segment === "gstr1") return "GSTR-1";
  if (segment === "gstr3b") return "GSTR-3B";
  if (segment === "ai-assistant") return "AI Assistant";
  return segment
    .split("-")
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

export function resolveBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const clean = pathname.split("?")[0] ?? "/";
  const segments = clean.split("/").filter(Boolean);

  if (segments.length === 0 || (segments.length === 1 && segments[0] === "dashboard")) {
    return [{ label: "Dashboard", href: "/dashboard" }];
  }

  const crumbs: BreadcrumbItem[] = [];
  let acc = "";

  for (const seg of segments) {
    acc += `/${seg}`;
    const navMatch = NAV_ITEMS.find((item) => item.href === acc);
    const subMatch = navMatch
      ? undefined
      : NAV_ITEMS.flatMap((i) => i.children ?? []).find((c) => c.href === acc);

    crumbs.push({
      label: navMatch?.title ?? subMatch?.title ?? titleCaseSegment(seg),
      href: acc,
    });
  }

  return crumbs;
}

export function findNavItemByPath(pathname: string): NavItem | undefined {
  const clean = pathname.split("?")[0] ?? "/";
  const firstSegment = clean.split("/").filter(Boolean)[0];
  if (!firstSegment) return undefined;
  return NAV_ITEMS.find((item) => item.href === `/${firstSegment}`);
}

export interface SearchEntry {
  id: string;
  title: string;
  description: string;
  href: string;
  module: string;
  phase: number;
}

export function searchNavigation(query: string, limit = 15): SearchEntry[] {
  const q = query.trim().toLowerCase();
  const entries: SearchEntry[] = [];

  for (const item of NAV_ITEMS) {
    entries.push({
      id: item.id,
      title: item.title,
      description: item.description,
      href: item.href,
      module: item.title,
      phase: item.phase,
    });

    for (const child of item.children ?? []) {
      if (child.href === item.href) continue;
      entries.push({
        id: `${item.id}:${child.href}`,
        title: `${item.title} / ${child.title}`,
        description: child.description,
        href: child.href,
        module: item.title,
        phase: item.phase,
      });
    }
  }

  if (!q) {
    return entries.slice(0, limit);
  }

  return entries
    .filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.href.toLowerCase().includes(q)
    )
    .slice(0, limit);
}
