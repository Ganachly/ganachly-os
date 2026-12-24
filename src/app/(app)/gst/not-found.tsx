import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function GstNotFound() {
  return <ModuleNotFound moduleName="GST" backHref="/gst" />;
}
