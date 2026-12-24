import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function ProductsNotFound() {
  return <ModuleNotFound moduleName="Products" backHref="/products" />;
}
