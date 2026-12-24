import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function AuditLogsNotFound() {
  return <ModuleNotFound moduleName="Audit Logs" backHref="/audit-logs" />;
}
