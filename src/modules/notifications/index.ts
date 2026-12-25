import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listLiveOperationalAlerts,
  listStoredNotifications,
  listNotificationPreferences,
} from "./repository";
export { NotificationsClient } from "./components/NotificationsClient";
export { NOTIFICATION_CATEGORIES } from "./types";
export type {
  NotificationCategory,
  NotificationSeverity,
  LiveAlertItem,
  StoredNotificationRow,
  NotificationPreferenceRow,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["notifications"]!;
export type { ModuleContract };
