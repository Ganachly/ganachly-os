import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function DocumentsNotFound() {
  return <ModuleNotFound moduleName="Documents" backHref="/documents" />;
}
