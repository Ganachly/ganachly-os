"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth } from "@/lib/auth/session";
import { toSafeClientError, type ActionResult } from "@/lib/errors";

const prefsSchema = z.object({
  hiddenWidgets: z.array(z.string().max(60)).max(20),
  defaultRange: z.enum([
    "today",
    "yesterday",
    "this_week",
    "this_month",
    "prev_month",
    "fy",
    "custom",
  ]),
});

export async function saveDashboardPreferencesAction(
  input: unknown
): Promise<ActionResult<{ saved: true }>> {
  try {
    const ctx = await requireApiAuth();
    const parsed = prefsSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid widget preferences." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("dashboard_preferences")
      .upsert(
        {
          business_id: ctx.businessId,
          user_id: ctx.userId,
          hidden_widgets: parsed.data.hiddenWidgets,
          default_range: parsed.data.defaultRange,
        },
        { onConflict: "business_id,user_id" }
      );

    if (error) return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    revalidatePath("/dashboard");
    return { ok: true, data: { saved: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
