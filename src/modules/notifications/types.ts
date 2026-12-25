export type NotificationCategory =
  | "order"
  | "payment"
  | "inventory"
  | "expiry"
  | "production"
  | "purchase"
  | "maintenance"
  | "employee"
  | "system";

export type NotificationSeverity = "info" | "warning" | "critical";

export interface LiveAlertItem {
  dedupKey: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  requiredPermission: string;
  title: string;
  message: string;
  actionHref: string;
}

export interface StoredNotificationRow {
  id: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
  actionHref: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPreferenceRow {
  category: NotificationCategory;
  inAppEnabled: boolean;
}

export const NOTIFICATION_CATEGORIES: { value: NotificationCategory; label: string }[] = [
  { value: "order", label: "Orders" },
  { value: "payment", label: "Payments" },
  { value: "inventory", label: "Low Stock" },
  { value: "expiry", label: "Near Expiry" },
  { value: "production", label: "Production" },
  { value: "purchase", label: "Purchases / Payables" },
  { value: "maintenance", label: "Equipment Maintenance" },
  { value: "employee", label: "Staff Tasks" },
  { value: "system", label: "System" },
];
