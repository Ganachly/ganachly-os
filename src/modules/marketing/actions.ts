"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, requirePermission, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import { redeemCouponSchema, saveCampaignSchema, saveCouponSchema } from "./schemas";

function revalidateMarketingPaths() {
  revalidatePath("/marketing");
  revalidatePath("/marketing/campaigns");
  revalidatePath("/marketing/coupons");
  revalidatePath("/marketing/analytics");
}

export async function saveCampaignAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("marketing.manage");
    const parsed = saveCampaignSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review campaign details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;

    if (d.id) {
      const { error } = await supabase
        .from("campaigns")
        .update({
          campaign_code: d.campaignCode.toUpperCase(),
          name: d.name,
          campaign_type: d.campaignType,
          channel: d.channel,
          status: d.status,
          start_date: d.startDate,
          end_date: d.endDate,
          budget_amount: Number(d.budgetAmount),
          actual_spend: Number(d.actualSpend),
          target_segment: d.targetSegment,
          notes: d.notes,
        })
        .eq("business_id", ctx.businessId)
        .eq("id", d.id);

      if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
      revalidateMarketingPaths();
      return { ok: true, data: { id: d.id } };
    }

    const { data, error } = await supabase
      .from("campaigns")
      .insert({
        business_id: ctx.businessId,
        campaign_code: d.campaignCode.toUpperCase(),
        name: d.name,
        campaign_type: d.campaignType,
        channel: d.channel,
        status: d.status,
        start_date: d.startDate,
        end_date: d.endDate,
        budget_amount: Number(d.budgetAmount),
        actual_spend: Number(d.actualSpend),
        target_segment: d.targetSegment,
        delivery_confirmed: false,
        notes: d.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to create campaign." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "marketing",
      action: "create_campaign",
      entityType: "campaign",
      entityId: data.id,
      afterData: { code: d.campaignCode.toUpperCase(), name: d.name },
    });

    revalidateMarketingPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function saveCouponAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("marketing.manage");
    const parsed = saveCouponSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review coupon details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const payload = {
      campaign_id: d.campaignId || null,
      code: d.code.toUpperCase(),
      description: d.description,
      discount_type: d.discountType,
      discount_value: Number(d.discountValue),
      min_order_amount: Number(d.minOrderAmount),
      max_discount_amount:
        d.maxDiscountAmount !== null && d.maxDiscountAmount !== undefined && d.maxDiscountAmount !== ""
          ? Number(d.maxDiscountAmount)
          : null,
      usage_limit: d.usageLimit ?? null,
      per_customer_limit: d.perCustomerLimit,
      valid_from: d.validFrom || null,
      valid_until: d.validUntil || null,
      is_active: d.isActive,
    };

    if (d.id) {
      const { error } = await supabase
        .from("coupons")
        .update(payload)
        .eq("business_id", ctx.businessId)
        .eq("id", d.id);

      if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
      revalidateMarketingPaths();
      return { ok: true, data: { id: d.id } };
    }

    const { data, error } = await supabase
      .from("coupons")
      .insert({
        business_id: ctx.businessId,
        created_by: ctx.userId,
        ...payload,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to create coupon." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "marketing",
      action: "create_coupon",
      entityType: "coupon",
      entityId: data.id,
      afterData: { code: payload.code, discountType: payload.discount_type },
    });

    revalidateMarketingPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function redeemCouponAction(
  input: unknown
): Promise<ActionResult<{ redemptionId: string; discountApplied: string; timesUsed: number }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "marketing.manage") &&
      !userHasPermission(ctx, "orders.create") &&
      !userHasPermission(ctx, "pos.sell")
    ) {
      throw new ForbiddenError("Missing permission to redeem coupons.", "marketing");
    }

    const parsed = redeemCouponSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review coupon code and order amount." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_redeem_coupon", {
      p_payload: {
        code: parsed.data.code.toUpperCase(),
        order_amount: Number(parsed.data.orderAmount),
        order_id: parsed.data.orderId ?? null,
        customer_id: parsed.data.customerId ?? null,
      },
    });

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    const res = data as {
      redemption_id: string;
      discount_applied: number;
      times_used: number;
    };

    revalidateMarketingPaths();
    return {
      ok: true,
      data: {
        redemptionId: res.redemption_id,
        discountApplied: String(res.discount_applied ?? 0),
        timesUsed: Number(res.times_used ?? 0),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
