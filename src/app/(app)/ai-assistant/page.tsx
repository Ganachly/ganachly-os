import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/ai-assistant";

export default function AiAssistantPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="AI Business Assistant"
      pageDescription="Read-only Google Gemini assistant grounded in authorised Ganachly data."
      activeHref="/ai-assistant"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
