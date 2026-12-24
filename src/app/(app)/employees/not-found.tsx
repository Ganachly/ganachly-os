import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function EmployeesNotFound() {
  return <ModuleNotFound moduleName="Employees" backHref="/employees" />;
}
