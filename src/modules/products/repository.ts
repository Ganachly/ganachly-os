import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ProductCategoryRow,
  ProductDetailData,
  ProductRow,
} from "./types";

export async function listProductCategories(
  businessId: string
): Promise<ProductCategoryRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("product_categories")
    .select("id, name, slug, description, sort_order, is_active")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sort_order,
    isActive: c.is_active,
  }));
}

export async function listProducts(
  businessId: string,
  filters?: { search?: string; categoryId?: string; status?: string; availableOnly?: boolean }
): Promise<ProductRow[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("products")
    .select(
      "id, category_id, name, sku, description, selling_price, cost_price, gst_rate_percent, tax_inclusive, hsn_sac_code, unit, is_available, is_eggless, is_customizable, is_seasonal, is_bundle, prep_time_minutes, status, created_at, product_categories(name)"
    )
    .eq("business_id", businessId)
    .order("name", { ascending: true });

  if (filters?.categoryId && filters.categoryId !== "all") {
    query = query.eq("category_id", filters.categoryId);
  }
  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters?.availableOnly) {
    query = query.eq("is_available", true).eq("status", "active");
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%`);
  }

  const { data } = await query;
  return (data ?? []).map((p) => ({
    id: p.id,
    categoryId: p.category_id,
    categoryName:
      (p.product_categories as { name: string } | null)?.name ?? "Uncategorised",
    name: p.name,
    sku: p.sku,
    description: p.description,
    sellingPrice: String(p.selling_price),
    costPrice: String(p.cost_price),
    gstRatePercent: String(p.gst_rate_percent),
    taxInclusive: p.tax_inclusive,
    hsnSacCode: p.hsn_sac_code,
    unit: p.unit,
    isAvailable: p.is_available,
    isEggless: p.is_eggless,
    isCustomizable: p.is_customizable,
    isSeasonal: p.is_seasonal,
    isBundle: p.is_bundle,
    prepTimeMinutes: p.prep_time_minutes,
    status: p.status as ProductRow["status"],
    createdAt: p.created_at,
  }));
}

export async function getProductDetail(
  businessId: string,
  productId: string
): Promise<ProductDetailData | null> {
  const supabase = await createServerSupabaseClient();
  const [prodRes, varRes, addonRes, bundleRes, histRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, category_id, name, sku, description, selling_price, cost_price, gst_rate_percent, tax_inclusive, hsn_sac_code, unit, is_available, is_eggless, is_customizable, is_seasonal, is_bundle, prep_time_minutes, status, created_at, product_categories(name)"
      )
      .eq("business_id", businessId)
      .eq("id", productId)
      .maybeSingle(),
    supabase
      .from("product_variants")
      .select("id, product_id, name, sku, price_override, cost_override, weight_grams, is_available, sort_order")
      .eq("business_id", businessId)
      .eq("product_id", productId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("product_addons")
      .select("id, product_id, name, price, is_available")
      .eq("business_id", businessId)
      .eq("product_id", productId)
      .order("name", { ascending: true }),
    supabase
      .from("product_bundle_items")
      .select("id, bundle_product_id, component_product_id, quantity, products!product_bundle_items_component_product_id_fkey(name, sku)")
      .eq("business_id", businessId)
      .eq("bundle_product_id", productId),
    supabase
      .from("product_price_history")
      .select("id, product_id, old_price, new_price, gst_rate_percent, reason, created_at")
      .eq("business_id", businessId)
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const p = prodRes.data;
  if (!p) return null;

  return {
    product: {
      id: p.id,
      categoryId: p.category_id,
      categoryName:
        (p.product_categories as { name: string } | null)?.name ?? "Uncategorised",
      name: p.name,
      sku: p.sku,
      description: p.description,
      sellingPrice: String(p.selling_price),
      costPrice: String(p.cost_price),
      gstRatePercent: String(p.gst_rate_percent),
      taxInclusive: p.tax_inclusive,
      hsnSacCode: p.hsn_sac_code,
      unit: p.unit,
      isAvailable: p.is_available,
      isEggless: p.is_eggless,
      isCustomizable: p.is_customizable,
      isSeasonal: p.is_seasonal,
      isBundle: p.is_bundle,
      prepTimeMinutes: p.prep_time_minutes,
      status: p.status as ProductRow["status"],
      createdAt: p.created_at,
    },
    variants: (varRes.data ?? []).map((v) => ({
      id: v.id,
      productId: v.product_id,
      name: v.name,
      sku: v.sku,
      priceOverride: v.price_override !== null ? String(v.price_override) : null,
      costOverride: v.cost_override !== null ? String(v.cost_override) : null,
      weightGrams: v.weight_grams !== null ? String(v.weight_grams) : null,
      isAvailable: v.is_available,
      sortOrder: v.sort_order,
    })),
    addons: (addonRes.data ?? []).map((a) => ({
      id: a.id,
      productId: a.product_id,
      name: a.name,
      price: String(a.price),
      isAvailable: a.is_available,
    })),
    bundleItems: (bundleRes.data ?? []).map((b) => {
      const comp = b.products as { name: string; sku: string } | null;
      return {
        id: b.id,
        bundleProductId: b.bundle_product_id,
        componentProductId: b.component_product_id,
        componentName: comp?.name ?? "Unknown",
        componentSku: comp?.sku ?? "",
        quantity: String(b.quantity),
      };
    }),
    priceHistory: (histRes.data ?? []).map((h) => ({
      id: h.id,
      productId: h.product_id,
      oldPrice: h.old_price !== null ? String(h.old_price) : null,
      newPrice: String(h.new_price),
      gstRatePercent: h.gst_rate_percent !== null ? String(h.gst_rate_percent) : null,
      reason: h.reason,
      createdAt: h.created_at,
    })),
  };
}
