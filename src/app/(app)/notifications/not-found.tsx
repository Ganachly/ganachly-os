import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function NotificationsNotFound() {
  return <ModuleNotFound moduleName="Notifications" backHref="/notifications" />;
}
