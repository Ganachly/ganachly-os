import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function PurchasesNotFound() {
  return <ModuleNotFound moduleName="Purchases" backHref="/purchases" />;
}
