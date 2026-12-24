import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function AssetsNotFound() {
  return <ModuleNotFound moduleName="Assets & Equipment" backHref="/assets" />;
}
