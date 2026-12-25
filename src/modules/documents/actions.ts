"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";

const archiveSchema = z.object({ id: z.string().uuid() });

export async function archiveDocumentAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("documents.delete");
    const parsed = archiveSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid document ID." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("documents")
      .update({
        archived_at: new Date().toISOString(),
        archived_by: ctx.userId,
      })
      .eq("business_id", ctx.businessId)
      .eq("id", parsed.data.id)
      .is("archived_at", null);

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "documents",
      action: "archive_document",
      entityType: "document",
      entityId: parsed.data.id,
      severity: "warning",
    });

    revalidatePath("/documents");
    return { ok: true, data: { id: parsed.data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
