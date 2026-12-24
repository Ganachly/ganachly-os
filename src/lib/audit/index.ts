import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createModuleLogger, redactSensitiveData } from "@/lib/logger";
import type { Json } from "@/types/database";

const logger = createModuleLogger("audit");

export type AuditSeverity = "info" | "warning" | "critical";

export interface AuditLogInput {
  businessId: string;
  actorUserId: string | null;
  actorEmail?: string | null;
  module: string;
  action: string;
  entityType?: string;
  entityId?: string;
  severity?: AuditSeverity;
  requestId?: string;
  beforeData?: Record<string, unknown> | null;
  afterData?: Record<string, unknown> | null;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("audit_logs").insert({
      business_id: input.businessId,
      actor_user_id: input.actorUserId,
      actor_email: input.actorEmail ?? null,
      module: input.module,
      action: input.action,
      entity_type: input.entityType ?? null,
      entity_id: input.entityId ?? null,
      severity: input.severity ?? "info",
      request_id: input.requestId ?? null,
      before_data: input.beforeData
        ? (redactSensitiveData(input.beforeData) as Json)
        : null,
      after_data: input.afterData
        ? (redactSensitiveData(input.afterData) as Json)
        : null,
      metadata: (redactSensitiveData(input.metadata ?? {}) as Json) ?? {},
    });

    if (error) {
      logger.error("Failed to insert audit log entry", {
        operation: "recordAuditLog",
        moduleName: input.module,
        action: input.action,
        error: error.message,
      });
    }
  } catch (err) {
    logger.error("Unexpected error while writing audit log", {
      operation: "recordAuditLog",
      error: err instanceof Error ? err.message : "unknown",
    });
  }
}
