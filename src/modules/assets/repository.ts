import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney } from "@/lib/decimal";
import type {
  AssetDepreciationRow,
  AssetDetailData,
  AssetMaintenanceRow,
  AssetRow,
} from "./types";

export async function listAssets(businessId: string): Promise<AssetRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("assets")
    .select(
      "id, asset_code, name, asset_category, brand_model, serial_number, purchase_date, purchase_price, warranty_expiry_date, condition, status, depreciation_method, useful_life_months, salvage_value, annual_depreciation_rate, accumulated_depreciation, current_book_value, maintenance_interval_days, next_maintenance_date, notes"
    )
    .eq("business_id", businessId)
    .order("name", { ascending: true })
    .limit(200);

  return (data ?? []).map((a) => ({
    id: a.id,
    assetCode: a.asset_code,
    name: a.name,
    assetCategory: a.asset_category as AssetRow["assetCategory"],
    brandModel: a.brand_model,
    serialNumber: a.serial_number,
    purchaseDate: a.purchase_date,
    purchasePrice: roundMoney(a.purchase_price).toFixed(2),
    warrantyExpiryDate: a.warranty_expiry_date,
    condition: a.condition as AssetRow["condition"],
    status: a.status as AssetRow["status"],
    depreciationMethod: a.depreciation_method as AssetRow["depreciationMethod"],
    usefulLifeMonths: a.useful_life_months,
    salvageValue: roundMoney(a.salvage_value).toFixed(2),
    annualDepreciationRate: String(a.annual_depreciation_rate),
    accumulatedDepreciation: roundMoney(a.accumulated_depreciation).toFixed(2),
    currentBookValue: roundMoney(a.current_book_value ?? 0).toFixed(2),
    maintenanceIntervalDays: a.maintenance_interval_days,
    nextMaintenanceDate: a.next_maintenance_date,
    notes: a.notes,
  }));
}

export async function getAssetDetail(
  businessId: string,
  assetId: string
): Promise<AssetDetailData | null> {
  const supabase = await createServerSupabaseClient();
  const { data: a } = await supabase
    .from("assets")
    .select(
      "id, asset_code, name, asset_category, brand_model, serial_number, purchase_date, purchase_price, warranty_expiry_date, condition, status, depreciation_method, useful_life_months, salvage_value, annual_depreciation_rate, accumulated_depreciation, current_book_value, maintenance_interval_days, next_maintenance_date, notes"
    )
    .eq("business_id", businessId)
    .eq("id", assetId)
    .maybeSingle();

  if (!a) return null;

  const [{ data: maint }, { data: dep }] = await Promise.all([
    supabase
      .from("asset_maintenance")
      .select(
        "id, asset_id, maintenance_type, scheduled_date, completed_date, vendor_name, technician_name, cost, status, next_due_date, notes"
      )
      .eq("business_id", businessId)
      .eq("asset_id", assetId)
      .order("scheduled_date", { ascending: false })
      .limit(50),
    supabase
      .from("asset_depreciation_entries")
      .select(
        "id, asset_id, period_year, period_month, financial_year, method, opening_book_value, depreciation_amount, closing_book_value, created_at"
      )
      .eq("business_id", businessId)
      .eq("asset_id", assetId)
      .order("period_year", { ascending: false })
      .order("period_month", { ascending: false })
      .limit(60),
  ]);

  return {
    id: a.id,
    assetCode: a.asset_code,
    name: a.name,
    assetCategory: a.asset_category as AssetRow["assetCategory"],
    brandModel: a.brand_model,
    serialNumber: a.serial_number,
    purchaseDate: a.purchase_date,
    purchasePrice: roundMoney(a.purchase_price).toFixed(2),
    warrantyExpiryDate: a.warranty_expiry_date,
    condition: a.condition as AssetRow["condition"],
    status: a.status as AssetRow["status"],
    depreciationMethod: a.depreciation_method as AssetRow["depreciationMethod"],
    usefulLifeMonths: a.useful_life_months,
    salvageValue: roundMoney(a.salvage_value).toFixed(2),
    annualDepreciationRate: String(a.annual_depreciation_rate),
    accumulatedDepreciation: roundMoney(a.accumulated_depreciation).toFixed(2),
    currentBookValue: roundMoney(a.current_book_value ?? 0).toFixed(2),
    maintenanceIntervalDays: a.maintenance_interval_days,
    nextMaintenanceDate: a.next_maintenance_date,
    notes: a.notes,
    maintenance: (maint ?? []).map((m) => ({
      id: m.id,
      assetId: m.asset_id,
      assetCode: a.asset_code,
      assetName: a.name,
      maintenanceType: m.maintenance_type as AssetMaintenanceRow["maintenanceType"],
      scheduledDate: m.scheduled_date,
      completedDate: m.completed_date,
      vendorName: m.vendor_name,
      technicianName: m.technician_name,
      cost: roundMoney(m.cost).toFixed(2),
      status: m.status as AssetMaintenanceRow["status"],
      nextDueDate: m.next_due_date,
      notes: m.notes,
    })),
    depreciationEntries: (dep ?? []).map((d) => ({
      id: d.id,
      assetId: d.asset_id,
      assetCode: a.asset_code,
      assetName: a.name,
      periodYear: d.period_year,
      periodMonth: d.period_month,
      financialYear: d.financial_year,
      method: d.method as AssetDepreciationRow["method"],
      openingBookValue: roundMoney(d.opening_book_value).toFixed(2),
      depreciationAmount: roundMoney(d.depreciation_amount).toFixed(2),
      closingBookValue: roundMoney(d.closing_book_value).toFixed(2),
      createdAt: d.created_at,
    })),
  };
}

export async function listAssetMaintenance(
  businessId: string
): Promise<AssetMaintenanceRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("asset_maintenance")
    .select(
      "id, asset_id, maintenance_type, scheduled_date, completed_date, vendor_name, technician_name, cost, status, next_due_date, notes, assets!asset_maintenance_asset_id_fkey(asset_code, name)"
    )
    .eq("business_id", businessId)
    .order("scheduled_date", { ascending: false })
    .limit(150);

  return (data ?? []).map((m) => {
    const ast = m.assets as { asset_code: string; name: string } | null;
    return {
      id: m.id,
      assetId: m.asset_id,
      assetCode: ast?.asset_code ?? "",
      assetName: ast?.name ?? "Asset",
      maintenanceType: m.maintenance_type as AssetMaintenanceRow["maintenanceType"],
      scheduledDate: m.scheduled_date,
      completedDate: m.completed_date,
      vendorName: m.vendor_name,
      technicianName: m.technician_name,
      cost: roundMoney(m.cost).toFixed(2),
      status: m.status as AssetMaintenanceRow["status"],
      nextDueDate: m.next_due_date,
      notes: m.notes,
    };
  });
}

export async function listAssetDepreciation(
  businessId: string
): Promise<AssetDepreciationRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("asset_depreciation_entries")
    .select(
      "id, asset_id, period_year, period_month, financial_year, method, opening_book_value, depreciation_amount, closing_book_value, created_at, assets!asset_depreciation_entries_asset_id_fkey(asset_code, name)"
    )
    .eq("business_id", businessId)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false })
    .limit(200);

  return (data ?? []).map((d) => {
    const ast = d.assets as { asset_code: string; name: string } | null;
    return {
      id: d.id,
      assetId: d.asset_id,
      assetCode: ast?.asset_code ?? "",
      assetName: ast?.name ?? "Asset",
      periodYear: d.period_year,
      periodMonth: d.period_month,
      financialYear: d.financial_year,
      method: d.method as AssetDepreciationRow["method"],
      openingBookValue: roundMoney(d.opening_book_value).toFixed(2),
      depreciationAmount: roundMoney(d.depreciation_amount).toFixed(2),
      closingBookValue: roundMoney(d.closing_book_value).toFixed(2),
      createdAt: d.created_at,
    };
  });
}
