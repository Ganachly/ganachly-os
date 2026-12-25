import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AiQueryLogRow } from "./types";

export async function listRecentAiQueries(
  businessId: string
): Promise<AiQueryLogRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("ai_query_logs")
    .select(
      "id, prompt, model_used, date_range_label, data_domains, status, latency_ms, created_at"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(15);

  return (data ?? []).map((r) => ({
    id: r.id,
    prompt: r.prompt,
    modelUsed: r.model_used,
    dateRangeLabel: r.date_range_label,
    dataDomains: r.data_domains ?? [],
    status: r.status as AiQueryLogRow["status"],
    latencyMs: r.latency_ms,
    createdAt: r.created_at,
  }));
}
