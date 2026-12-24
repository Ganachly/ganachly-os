import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function ProductionNotFound() {
  return <ModuleNotFound moduleName="Production" backHref="/production" />;
}
