import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney } from "@/lib/decimal";
import { buildHsnSummary, computeGstWorkingSummary } from "./calculations";
import type { GstPurchaseLineRow, GstSalesLineRow, TaxRateRow } from "./types";

export async function listTaxRates(businessId: string): Promise<TaxRateRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("tax_rates")
    .select(
      "id, name, hsn_sac_code, rate_percent, supply_category, effective_from, effective_to, is_default, is_active, notes"
    )
    .eq("business_id", businessId)
    .order("rate_percent", { ascending: true });

  return (data ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    hsnSacCode: t.hsn_sac_code,
    ratePercent: String(t.rate_percent),
    supplyCategory: t.supply_category as "goods" | "services",
    effectiveFrom: t.effective_from,
    effectiveTo: t.effective_to,
    isDefault: t.is_default,
    isActive: t.is_active,
    notes: t.notes,
  }));
}

export async function getGstSalesRegister(
  businessId: string
): Promise<GstSalesLineRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("invoices")
    .select(
      "id, invoice_number, invoice_date, customer_snapshot, place_of_supply_state_code, taxable_amount, cgst_amount, sgst_amount, igst_amount, total_tax, total_amount"
    )
    .eq("business_id", businessId)
    .order("invoice_date", { ascending: false })
    .limit(250);

  return (data ?? []).map((inv) => {
    const snap = inv.customer_snapshot as { name?: string; full_name?: string } | null;
    return {
      id: inv.id,
      invoiceNumber: inv.invoice_number,
      invoiceDate: inv.invoice_date,
      customerName: snap?.name ?? snap?.full_name ?? "Walk-in Customer",
      placeOfSupplyStateCode: inv.place_of_supply_state_code,
      taxableAmount: roundMoney(inv.taxable_amount).toFixed(2),
      cgstAmount: roundMoney(inv.cgst_amount).toFixed(2),
      sgstAmount: roundMoney(inv.sgst_amount).toFixed(2),
      igstAmount: roundMoney(inv.igst_amount).toFixed(2),
      totalTax: roundMoney(inv.total_tax).toFixed(2),
      totalAmount: roundMoney(inv.total_amount).toFixed(2),
    };
  });
}

export async function getGstPurchaseRegister(
  businessId: string
): Promise<GstPurchaseLineRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("supplier_invoices")
    .select(
      "id, internal_bill_number, supplier_invoice_number, invoice_date, supplier_gstin, supplier_state_code, taxable_amount, cgst_amount, sgst_amount, igst_amount, tax_amount, total_amount, itc_eligibility, suppliers!supplier_invoices_supplier_id_fkey(name)"
    )
    .eq("business_id", businessId)
    .order("invoice_date", { ascending: false })
    .limit(250);

  return (data ?? []).map((inv) => ({
    id: inv.id,
    billNumber: inv.internal_bill_number,
    supplierInvoiceNumber: inv.supplier_invoice_number,
    invoiceDate: inv.invoice_date,
    supplierName: (inv.suppliers as { name: string } | null)?.name ?? "Supplier",
    supplierGstin: inv.supplier_gstin,
    supplierStateCode: inv.supplier_state_code,
    taxableAmount: roundMoney(inv.taxable_amount).toFixed(2),
    cgstAmount: roundMoney(inv.cgst_amount).toFixed(2),
    sgstAmount: roundMoney(inv.sgst_amount).toFixed(2),
    igstAmount: roundMoney(inv.igst_amount).toFixed(2),
    totalTax: roundMoney(inv.tax_amount).toFixed(2),
    totalAmount: roundMoney(inv.total_amount).toFixed(2),
    itcEligibility: inv.itc_eligibility as GstPurchaseLineRow["itcEligibility"],
  }));
}

export async function getGstOverviewData(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const [sales, purchases, invoiceItemsRes] = await Promise.all([
    getGstSalesRegister(businessId),
    getGstPurchaseRegister(businessId),
    supabase
      .from("invoice_items")
      .select("hsn_sac_code, gst_rate_percent, taxable_amount, cgst_amount, sgst_amount, igst_amount")
      .eq("business_id", businessId)
      .limit(500),
  ]);

  const summary = computeGstWorkingSummary(sales, purchases);
  const hsnSummary = buildHsnSummary(
    (invoiceItemsRes.data ?? []).map((it) => ({
      hsnSacCode: it.hsn_sac_code,
      ratePercent: it.gst_rate_percent,
      taxableAmount: it.taxable_amount,
      cgstAmount: it.cgst_amount,
      sgstAmount: it.sgst_amount,
      igstAmount: it.igst_amount,
    }))
  );

  return { sales, purchases, summary, hsnSummary };
}
