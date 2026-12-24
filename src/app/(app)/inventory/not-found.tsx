import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function InventoryNotFound() {
  return <ModuleNotFound moduleName="Inventory" backHref="/inventory" />;
}
