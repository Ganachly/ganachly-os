import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AuditLogQuery, AuditLogRow } from "@/modules/audit-logs/types";

export async function listAuditLogs(
  businessId: string,
  params: AuditLogQuery
): Promise<{
  rows: AuditLogRow[];
  total: number;
  page: number;
  pageSize: number;
  modules: string[];
}> {
  const supabase = await createServerSupabaseClient();
  const pageSize = Math.min(Math.max(params.pageSize ?? 25, 1), 100);
  const page = Math.max(params.page ?? 1, 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("audit_logs")
    .select(
      "id, actor_email, module, action, entity_type, entity_id, severity, request_id, before_data, after_data, metadata, created_at",
      { count: "exact" }
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (params.module && params.module !== "all") {
    query = query.eq("module", params.module);
  }
  if (params.severity && params.severity !== "all") {
    query = query.eq("severity", params.severity);
  }
  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    query = query.or(
      `action.ilike.%${q}%,actor_email.ilike.%${q}%,entity_id.ilike.%${q}%`
    );
  }

  const [res, modulesRes] = await Promise.all([
    query,
    supabase
      .from("audit_logs")
      .select("module")
      .eq("business_id", businessId)
      .limit(200),
  ]);

  const moduleSet = new Set<string>();
  for (const m of modulesRes.data ?? []) {
    moduleSet.add(m.module);
  }

  return {
    rows: (res.data ?? []).map((row) => ({
      id: row.id,
      actorEmail: row.actor_email,
      module: row.module,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      severity: row.severity,
      requestId: row.request_id,
      beforeData: row.before_data,
      afterData: row.after_data,
      metadata: row.metadata,
      createdAt: row.created_at,
    })),
    total: res.count ?? 0,
    page,
    pageSize,
    modules: Array.from(moduleSet).sort(),
  };
}
