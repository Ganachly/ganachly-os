import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function FinanceNotFound() {
  return <ModuleNotFound moduleName="Finance" backHref="/finance" />;
}
