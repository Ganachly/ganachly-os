import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function CustomersNotFound() {
  return <ModuleNotFound moduleName="Customers" backHref="/customers" />;
}
