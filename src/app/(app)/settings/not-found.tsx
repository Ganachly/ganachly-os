import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function SettingsNotFound() {
  return <ModuleNotFound moduleName="Settings" backHref="/settings" />;
}
