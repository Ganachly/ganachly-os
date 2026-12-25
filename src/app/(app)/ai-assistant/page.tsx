import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { getServerEnv, isGeminiConfigured } from "@/lib/env";
import { AiAssistantClient, listRecentAiQueries } from "@/modules/ai-assistant";

export const dynamic = "force-dynamic";

export default async function AiAssistantPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "ai_assistant.view")) {
    return <AccessDeniedCard permission="ai_assistant.view" />;
  }

  const env = getServerEnv();
  const recentLogs = await listRecentAiQueries(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">
          AI Business Assistant
        </h1>
        <p className="text-sm text-[#4A281C]/70">
          Read-only business Q&amp;A powered by Google Gemini and grounded in your authorised database records.
        </p>
      </div>
      <AiAssistantClient
        geminiConfigured={isGeminiConfigured()}
        modelName={env.GEMINI_MODEL}
        canQuery={userHasPermission(ctx, "ai_assistant.query")}
        recentLogs={recentLogs}
      />
    </div>
  );
}
