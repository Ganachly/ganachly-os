import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function EventsNotFound() {
  return <ModuleNotFound moduleName="Events & Stalls" backHref="/events" />;
}
