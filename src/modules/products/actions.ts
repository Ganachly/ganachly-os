"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  addBundleItemSchema,
  categorySchema,
  createAddonSchema,
  createProductSchema,
  createVariantSchema,
  updatePriceSchema,
} from "./schemas";

export async function saveCategoryAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Check category name and slug.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    if (parsed.data.id) {
      const { error } = await supabase
        .from("product_categories")
        .update({
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          sort_order: parsed.data.sortOrder,
          is_active: parsed.data.isActive,
        })
        .eq("id", parsed.data.id)
        .eq("business_id", ctx.businessId);
      if (error) {
        return { ok: false, error: { code: "CONFLICT", message: error.message } };
      }
      revalidatePath("/products/categories");
      revalidatePath("/products");
      return { ok: true, data: { id: parsed.data.id } };
    }

    const { data, error } = await supabase
      .from("product_categories")
      .insert({
        business_id: ctx.businessId,
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        sort_order: parsed.data.sortOrder,
        is_active: parsed.data.isActive,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: "Category slug may already exist." },
      };
    }

    revalidatePath("/products/categories");
    revalidatePath("/products");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createProductAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const parsed = createProductSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review product details.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .insert({
        business_id: ctx.businessId,
        category_id: parsed.data.categoryId || null,
        name: parsed.data.name,
        sku: parsed.data.sku.toUpperCase(),
        description: parsed.data.description,
        selling_price: Number(parsed.data.sellingPrice),
        cost_price: Number(parsed.data.costPrice),
        gst_rate_percent: Number(parsed.data.gstRatePercent),
        tax_inclusive: parsed.data.taxInclusive,
        hsn_sac_code: parsed.data.hsnSacCode || null,
        unit: parsed.data.unit,
        is_available: parsed.data.isAvailable,
        is_eggless: parsed.data.isEggless,
        is_customizable: parsed.data.isCustomizable,
        is_seasonal: parsed.data.isSeasonal,
        is_bundle: parsed.data.isBundle,
        prep_time_minutes: parsed.data.prepTimeMinutes,
        status: parsed.data.status,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: "Could not create product (SKU may already exist)." },
      };
    }

    await supabase.from("product_price_history").insert({
      business_id: ctx.businessId,
      product_id: data.id,
      old_price: null,
      new_price: Number(parsed.data.sellingPrice),
      gst_rate_percent: Number(parsed.data.gstRatePercent),
      reason: "Initial catalogue price",
      changed_by: ctx.userId,
    });

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "products",
      action: "product_created",
      entityType: "product",
      entityId: data.id,
      afterData: { sku: parsed.data.sku.toUpperCase(), name: parsed.data.name, selling_price: parsed.data.sellingPrice },
    });

    revalidatePath("/products");
    revalidatePath("/pos");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function toggleProductAvailabilityAction(
  productId: string,
  isAvailable: boolean
): Promise<ActionResult<{ updated: true }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("products")
      .update({ is_available: isAvailable })
      .eq("id", productId)
      .eq("business_id", ctx.businessId);
    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Update failed." } };
    }
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/pos");
    return { ok: true, data: { updated: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateProductPriceAction(
  input: unknown
): Promise<ActionResult<{ updated: true }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const parsed = updatePriceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Provide valid price, GST rate, and reason.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: existing } = await supabase
      .from("products")
      .select("id, selling_price, gst_rate_percent")
      .eq("id", parsed.data.productId)
      .eq("business_id", ctx.businessId)
      .maybeSingle();

    if (!existing) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Product not found." } };
    }

    const newPriceNum = Number(parsed.data.newPrice);
    const newGstNum = Number(parsed.data.gstRatePercent);

    const { error } = await supabase
      .from("products")
      .update({ selling_price: newPriceNum, gst_rate_percent: newGstNum })
      .eq("id", existing.id)
      .eq("business_id", ctx.businessId);

    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not update price." } };
    }

    await supabase.from("product_price_history").insert({
      business_id: ctx.businessId,
      product_id: existing.id,
      old_price: existing.selling_price,
      new_price: newPriceNum,
      gst_rate_percent: newGstNum,
      reason: parsed.data.reason,
      changed_by: ctx.userId,
    });

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "products",
      action: "product_price_updated",
      entityType: "product",
      entityId: existing.id,
      severity: "warning",
      beforeData: { selling_price: existing.selling_price, gst_rate_percent: existing.gst_rate_percent },
      afterData: { selling_price: newPriceNum, gst_rate_percent: newGstNum, reason: parsed.data.reason },
    });

    revalidatePath("/products");
    revalidatePath("/products/pricing");
    revalidatePath(`/products/${existing.id}`);
    revalidatePath("/pos");
    return { ok: true, data: { updated: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addVariantAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const parsed = createVariantSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid variant fields." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("product_variants")
      .insert({
        business_id: ctx.businessId,
        product_id: parsed.data.productId,
        name: parsed.data.name,
        sku: parsed.data.sku.toUpperCase(),
        price_override: parsed.data.priceOverride ? Number(parsed.data.priceOverride) : null,
        weight_grams: parsed.data.weightGrams ? Number(parsed.data.weightGrams) : null,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: "Could not add variant (SKU may exist)." } };
    }

    revalidatePath(`/products/${parsed.data.productId}`);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addAddonAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const parsed = createAddonSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid add-on fields." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("product_addons")
      .insert({
        business_id: ctx.businessId,
        product_id: parsed.data.productId,
        name: parsed.data.name,
        price: Number(parsed.data.price),
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not add add-on." } };
    }

    revalidatePath(`/products/${parsed.data.productId}`);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addBundleItemAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("products.manage");
    const parsed = addBundleItemSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid bundle component." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("product_bundle_items")
      .insert({
        business_id: ctx.businessId,
        bundle_product_id: parsed.data.bundleProductId,
        component_product_id: parsed.data.componentProductId,
        quantity: Number(parsed.data.quantity),
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: "Component already in bundle or invalid." } };
    }

    revalidatePath(`/products/${parsed.data.bundleProductId}`);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
