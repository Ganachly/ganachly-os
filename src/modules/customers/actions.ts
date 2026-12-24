"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  adjustLoyaltySchema,
  createCustomerSchema,
  createFeedbackSchema,
  customerAddressSchema,
  customerNoteSchema,
} from "./schemas";

export async function createCustomerAction(
  input: unknown
): Promise<ActionResult<{ id: string; customerCode: string }>> {
  try {
    const ctx = await requirePermission("customers.manage");
    const parsed = createCustomerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please check customer details.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const code = `CUS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("customers")
      .insert({
        business_id: ctx.businessId,
        customer_code: code,
        full_name: parsed.data.fullName,
        phone: parsed.data.phone || null,
        email: parsed.data.email || null,
        birthday: parsed.data.birthday || null,
        anniversary: parsed.data.anniversary || null,
        source: parsed.data.source,
        preferences: parsed.data.preferences,
        dietary_notes: parsed.data.dietaryNotes,
        marketing_consent: parsed.data.marketingConsent,
        consent_recorded_at: parsed.data.marketingConsent
          ? new Date().toISOString()
          : null,
        gstin: parsed.data.gstin || null,
        state_code: parsed.data.stateCode,
        created_by: ctx.userId,
      })
      .select("id, customer_code")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: {
          code: "CONFLICT",
          message: "Could not save customer (phone number may already exist).",
        },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "customers",
      action: "customer_created",
      entityType: "customer",
      entityId: data.id,
      afterData: { customer_code: data.customer_code, full_name: parsed.data.fullName },
    });

    revalidatePath("/customers");
    return { ok: true, data: { id: data.id, customerCode: data.customer_code } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addCustomerAddressAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("customers.manage");
    const parsed = customerAddressSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid address." } };
    }
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("customer_addresses")
      .insert({
        business_id: ctx.businessId,
        customer_id: parsed.data.customerId,
        label: parsed.data.label,
        address_line1: parsed.data.addressLine1,
        address_line2: parsed.data.addressLine2,
        city: parsed.data.city,
        state: parsed.data.state,
        state_code: parsed.data.stateCode,
        pincode: parsed.data.pincode,
      })
      .select("id")
      .single();
    if (error || !data) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not add address." } };
    }
    revalidatePath(`/customers/${parsed.data.customerId}`);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addCustomerNoteAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("customers.manage");
    const parsed = customerNoteSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Note cannot be empty." } };
    }
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("customer_notes")
      .insert({
        business_id: ctx.businessId,
        customer_id: parsed.data.customerId,
        note: parsed.data.note,
        created_by: ctx.userId,
      })
      .select("id")
      .single();
    if (error || !data) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not add note." } };
    }
    revalidatePath(`/customers/${parsed.data.customerId}`);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function adjustLoyaltyPointsAction(
  input: unknown
): Promise<ActionResult<{ balanceAfter: number }>> {
  try {
    const ctx = await requirePermission("customers.manage");
    const parsed = adjustLoyaltySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Enter valid points and reason." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_adjust_loyalty_points", {
      p_customer_id: parsed.data.customerId,
      p_tx_type: parsed.data.txType,
      p_points: parsed.data.points,
      p_reason: parsed.data.reason,
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const out = data as { balance_after?: number } | null;
    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "customers",
      action: "loyalty_adjusted",
      entityType: "customer",
      entityId: parsed.data.customerId,
      afterData: { tx_type: parsed.data.txType, points: parsed.data.points, balance_after: out?.balance_after },
    });

    revalidatePath("/customers/loyalty");
    revalidatePath(`/customers/${parsed.data.customerId}`);
    return { ok: true, data: { balanceAfter: Number(out?.balance_after ?? 0) } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createFeedbackAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("customers.manage");
    const parsed = createFeedbackSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid feedback entry." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("customer_feedback")
      .insert({
        business_id: ctx.businessId,
        customer_id: parsed.data.customerId || null,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        channel: parsed.data.channel,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not save feedback." } };
    }
    revalidatePath("/customers/feedback");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function toggleFeedbackResolvedAction(
  feedbackId: string,
  resolved: boolean
): Promise<ActionResult<{ updated: true }>> {
  try {
    const ctx = await requirePermission("customers.manage");
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("customer_feedback")
      .update({ resolved })
      .eq("id", feedbackId)
      .eq("business_id", ctx.businessId);
    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not update feedback." } };
    }
    revalidatePath("/customers/feedback");
    return { ok: true, data: { updated: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
