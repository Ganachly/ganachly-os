import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function DashboardNotFound() {
  return <ModuleNotFound moduleName="Dashboard" backHref="/dashboard" />;
}
