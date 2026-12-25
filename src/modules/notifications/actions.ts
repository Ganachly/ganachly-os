"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import { listLiveOperationalAlerts } from "./repository";
import { markReadSchema, savePreferenceSchema } from "./schemas";

export async function syncOperationalAlertsAction(): Promise<
  ActionResult<{ created: number }>
> {
  try {
    const ctx = await requirePermission("notifications.view");
    const alerts = await listLiveOperationalAlerts(ctx);
    if (alerts.length === 0) return { ok: true, data: { created: 0 } };

    const supabase = await createServerSupabaseClient();
    const { data: existing } = await supabase
      .from("notifications")
      .select("dedup_key")
      .eq("business_id", ctx.businessId)
      .in(
        "dedup_key",
        alerts.map((a) => a.dedupKey)
      );

    const existingKeys = new Set((existing ?? []).map((e) => e.dedup_key));
    const toInsert = alerts.filter((a) => !existingKeys.has(a.dedupKey));

    if (toInsert.length > 0) {
      await supabase.from("notifications").insert(
        toInsert.map((a) => ({
          business_id: ctx.businessId,
          recipient_user_id: null,
          required_permission: a.requiredPermission,
          category: a.category,
          severity: a.severity,
          title: a.title,
          message: a.message,
          action_href: a.actionHref,
          dedup_key: a.dedupKey,
        }))
      );
    }

    revalidatePath("/notifications");
    return { ok: true, data: { created: toInsert.length } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function markNotificationReadAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("notifications.view");
    const parsed = markReadSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid notification ID." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("business_id", ctx.businessId)
      .eq("id", parsed.data.id);

    if (error) return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    revalidatePath("/notifications");
    return { ok: true, data: { id: parsed.data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function markAllNotificationsReadAction(): Promise<
  ActionResult<{ updated: boolean }>
> {
  try {
    const ctx = await requirePermission("notifications.view");
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("business_id", ctx.businessId)
      .eq("is_read", false);

    if (error) return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    revalidatePath("/notifications");
    return { ok: true, data: { updated: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function saveNotificationPreferenceAction(
  input: unknown
): Promise<ActionResult<{ category: string; inAppEnabled: boolean }>> {
  try {
    const ctx = await requirePermission("notifications.view");
    const parsed = savePreferenceSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid preference." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("notification_preferences")
      .upsert(
        {
          business_id: ctx.businessId,
          user_id: ctx.userId,
          category: parsed.data.category,
          in_app_enabled: parsed.data.inAppEnabled,
        },
        { onConflict: "business_id,user_id,category" }
      );

    if (error) return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    revalidatePath("/notifications");
    return { ok: true, data: parsed.data };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
