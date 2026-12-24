import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import type {
  GoodsReceiptRow,
  PurchaseOrderItemRow,
  PurchaseOrderRow,
  PurchasingSummaryStats,
  SupplierInvoiceRow,
  SupplierRow,
} from "./types";

export async function listSuppliers(businessId: string): Promise<SupplierRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("suppliers")
    .select(
      "id, supplier_code, name, contact_person, phone, email, address, city, state, state_code, gstin, payment_terms_days, notes, is_active"
    )
    .eq("business_id", businessId)
    .order("name", { ascending: true });

  return (data ?? []).map((s) => ({
    id: s.id,
    supplierCode: s.supplier_code,
    name: s.name,
    contactPerson: s.contact_person,
    phone: s.phone,
    email: s.email,
    address: s.address,
    city: s.city,
    state: s.state,
    stateCode: s.state_code,
    gstin: s.gstin,
    paymentTermsDays: s.payment_terms_days,
    notes: s.notes,
    isActive: s.is_active,
  }));
}

export async function listPurchaseOrders(
  businessId: string
): Promise<PurchaseOrderRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("purchase_orders")
    .select(
      "id, po_number, supplier_id, supplier_state_code, order_date, expected_date, status, taxable_amount, tax_amount, total_amount, notes, suppliers!purchase_orders_supplier_id_fkey(name), purchase_order_items(id, inventory_item_id, item_name_snapshot, sku_snapshot, unit_id, ordered_qty, received_qty, unit_price, gst_rate_percent, taxable_amount, cgst_amount, sgst_amount, igst_amount, line_total, inventory_units!purchase_order_items_unit_id_fkey(code))"
    )
    .eq("business_id", businessId)
    .order("order_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((po) => {
    const rawItems = Array.isArray(po.purchase_order_items) ? po.purchase_order_items : [];
    const items: PurchaseOrderItemRow[] = rawItems.map((it) => ({
      id: it.id,
      inventoryItemId: it.inventory_item_id,
      itemName: it.item_name_snapshot,
      sku: it.sku_snapshot,
      unitId: it.unit_id,
      unitCode: (it.inventory_units as { code: string } | null)?.code ?? "",
      orderedQty: roundQty(it.ordered_qty).toFixed(4),
      receivedQty: roundQty(it.received_qty).toFixed(4),
      unitPrice: roundMoney(it.unit_price).toFixed(2),
      gstRatePercent: String(it.gst_rate_percent),
      taxableAmount: roundMoney(it.taxable_amount).toFixed(2),
      cgstAmount: roundMoney(it.cgst_amount).toFixed(2),
      sgstAmount: roundMoney(it.sgst_amount).toFixed(2),
      igstAmount: roundMoney(it.igst_amount).toFixed(2),
      lineTotal: roundMoney(it.line_total).toFixed(2),
    }));

    return {
      id: po.id,
      poNumber: po.po_number,
      supplierId: po.supplier_id,
      supplierName: (po.suppliers as { name: string } | null)?.name ?? "Unknown Supplier",
      supplierStateCode: po.supplier_state_code,
      orderDate: po.order_date,
      expectedDate: po.expected_date,
      status: po.status as PurchaseOrderRow["status"],
      taxableAmount: roundMoney(po.taxable_amount).toFixed(2),
      taxAmount: roundMoney(po.tax_amount).toFixed(2),
      totalAmount: roundMoney(po.total_amount).toFixed(2),
      notes: po.notes,
      items,
    };
  });
}

export async function listGoodsReceipts(
  businessId: string
): Promise<GoodsReceiptRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("goods_receipts")
    .select(
      "id, grn_number, supplier_id, purchase_order_id, received_date, challan_number, qc_status, status, notes, suppliers!goods_receipts_supplier_id_fkey(name), purchase_orders!goods_receipts_purchase_order_id_fkey(po_number), goods_receipt_items(id)"
    )
    .eq("business_id", businessId)
    .order("received_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((g) => ({
    id: g.id,
    grnNumber: g.grn_number,
    supplierId: g.supplier_id,
    supplierName: (g.suppliers as { name: string } | null)?.name ?? "Unknown",
    purchaseOrderId: g.purchase_order_id,
    poNumber: (g.purchase_orders as { po_number: string } | null)?.po_number ?? null,
    receivedDate: g.received_date,
    challanNumber: g.challan_number,
    qcStatus: g.qc_status as GoodsReceiptRow["qcStatus"],
    status: g.status as GoodsReceiptRow["status"],
    itemCount: Array.isArray(g.goods_receipt_items) ? g.goods_receipt_items.length : 0,
    notes: g.notes,
  }));
}

export async function listSupplierInvoices(
  businessId: string
): Promise<SupplierInvoiceRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("supplier_invoices")
    .select(
      "id, internal_bill_number, supplier_invoice_number, supplier_id, purchase_order_id, invoice_date, due_date, supplier_gstin, supplier_state_code, taxable_amount, cgst_amount, sgst_amount, igst_amount, tax_amount, total_amount, paid_amount, balance_due, payment_status, itc_eligibility, journal_entry_id, suppliers!supplier_invoices_supplier_id_fkey(name)"
    )
    .eq("business_id", businessId)
    .order("invoice_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(150);

  return (data ?? []).map((inv) => ({
    id: inv.id,
    internalBillNumber: inv.internal_bill_number,
    supplierInvoiceNumber: inv.supplier_invoice_number,
    supplierId: inv.supplier_id,
    supplierName: (inv.suppliers as { name: string } | null)?.name ?? "Unknown",
    supplierGstin: inv.supplier_gstin,
    supplierStateCode: inv.supplier_state_code,
    purchaseOrderId: inv.purchase_order_id,
    invoiceDate: inv.invoice_date,
    dueDate: inv.due_date,
    taxableAmount: roundMoney(inv.taxable_amount).toFixed(2),
    cgstAmount: roundMoney(inv.cgst_amount).toFixed(2),
    sgstAmount: roundMoney(inv.sgst_amount).toFixed(2),
    igstAmount: roundMoney(inv.igst_amount).toFixed(2),
    taxAmount: roundMoney(inv.tax_amount).toFixed(2),
    totalAmount: roundMoney(inv.total_amount).toFixed(2),
    paidAmount: roundMoney(inv.paid_amount).toFixed(2),
    balanceDue: roundMoney(inv.balance_due ?? 0).toFixed(2),
    paymentStatus: inv.payment_status as SupplierInvoiceRow["paymentStatus"],
    itcEligibility: inv.itc_eligibility as SupplierInvoiceRow["itcEligibility"],
    journalEntryId: inv.journal_entry_id,
  }));
}

export async function getPurchasingSummaryStats(
  businessId: string
): Promise<PurchasingSummaryStats> {
  const [suppliers, pos, grns, bills] = await Promise.all([
    listSuppliers(businessId),
    listPurchaseOrders(businessId),
    listGoodsReceipts(businessId),
    listSupplierInvoices(businessId),
  ]);

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  let totalPayables = toDecimal(0);
  let overdue = 0;
  for (const b of bills) {
    if (b.paymentStatus === "unpaid" || b.paymentStatus === "partial") {
      totalPayables = totalPayables.plus(toDecimal(b.balanceDue));
      if (b.dueDate && b.dueDate < today) overdue += 1;
    }
  }

  return {
    activeSuppliers: suppliers.filter((s) => s.isActive).length,
    openPoCount: pos.filter(
      (p) => !["received", "cancelled"].includes(p.status)
    ).length,
    grnCount: grns.length,
    totalPayables: roundMoney(totalPayables).toFixed(2),
    overdueBillsCount: overdue,
  };
}
