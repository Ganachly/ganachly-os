import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function OrdersNotFound() {
  return <ModuleNotFound moduleName="Orders" backHref="/orders" />;
}
