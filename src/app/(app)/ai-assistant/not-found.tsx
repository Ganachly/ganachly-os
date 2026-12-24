import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function AiAssistantNotFound() {
  return <ModuleNotFound moduleName="AI Assistant" backHref="/ai-assistant" />;
}
