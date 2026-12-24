export type FeatureFlagKey =
  | "orders"
  | "pos"
  | "products"
  | "customers"
  | "inventory"
  | "recipes"
  | "production"
  | "purchases"
  | "finance"
  | "gst"
  | "events"
  | "employees"
  | "assets"
  | "marketing"
  | "reports"
  | "ai_assistant"
  | "documents"
  | "notifications";

const DEFAULT_FLAGS: Record<FeatureFlagKey, boolean> = {
  orders: true,
  pos: true,
  products: true,
  customers: true,
  inventory: true,
  recipes: true,
  production: true,
  purchases: true,
  finance: true,
  gst: true,
  events: true,
  employees: true,
  assets: true,
  marketing: true,
  reports: true,
  ai_assistant: true,
  documents: true,
  notifications: true,
};

export function isModuleEnabled(
  flag: FeatureFlagKey,
  overrides?: Partial<Record<FeatureFlagKey, boolean>>
): boolean {
  if (overrides && typeof overrides[flag] === "boolean") {
    return overrides[flag];
  }
  return DEFAULT_FLAGS[flag];
}

export function getDefaultFeatureFlags(): Readonly<
  Record<FeatureFlagKey, boolean>
> {
  return DEFAULT_FLAGS;
}
