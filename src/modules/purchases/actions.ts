"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, requirePermission, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { calculateGST, type IndianStateCode } from "@/lib/gst";
import { roundMoney, toDecimal } from "@/lib/decimal";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  createPurchaseOrderSchema,
  receiveGoodsSchema,
  recordSupplierInvoiceSchema,
  recordSupplierPaymentSchema,
  supplierSchema,
} from "./schemas";

function revalidatePurchasePaths() {
  revalidatePath("/purchases");
  revalidatePath("/purchases/suppliers");
  revalidatePath("/purchases/orders");
  revalidatePath("/purchases/receiving");
  revalidatePath("/purchases/invoices");
  revalidatePath("/inventory");
  revalidatePath("/inventory/batches");
  revalidatePath("/inventory/movements");
  revalidatePath("/finance");
  revalidatePath("/finance/payables");
  revalidatePath("/finance/journals");
  revalidatePath("/gst");
  revalidatePath("/gst/purchase-register");
  revalidatePath("/gst/input-tax-credit");
}

export async function saveSupplierAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("purchases.create");
    const parsed = supplierSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the supplier details.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const payload = {
      business_id: ctx.businessId,
      supplier_code: parsed.data.supplierCode.toUpperCase(),
      name: parsed.data.name,
      contact_person: parsed.data.contactPerson,
      phone: parsed.data.phone,
      email: parsed.data.email || "",
      address: parsed.data.address,
      city: parsed.data.city,
      state: parsed.data.state,
      state_code: parsed.data.stateCode,
      gstin: parsed.data.gstin.toUpperCase(),
      payment_terms_days: parsed.data.paymentTermsDays,
      notes: parsed.data.notes,
      is_active: parsed.data.isActive,
    };

    if (parsed.data.id) {
      const { error } = await supabase
        .from("suppliers")
        .update(payload)
        .eq("id", parsed.data.id)
        .eq("business_id", ctx.businessId);
      if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
      revalidatePurchasePaths();
      return { ok: true, data: { id: parsed.data.id } };
    }

    const { data, error } = await supabase
      .from("suppliers")
      .insert(payload)
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to save supplier." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "purchases",
      action: "create_supplier",
      entityType: "supplier",
      entityId: data.id,
      afterData: { code: payload.supplier_code, name: payload.name },
    });

    revalidatePurchasePaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createPurchaseOrderAction(
  input: unknown
): Promise<ActionResult<{ poId: string; poNumber: string }>> {
  try {
    const ctx = await requirePermission("purchases.create");
    const parsed = createPurchaseOrderSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the purchase order lines.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const [{ data: loc }, { data: supplier }, { data: bizSettings }, { data: invItems }] =
      await Promise.all([
        supabase
          .from("locations")
          .select("id")
          .eq("business_id", ctx.businessId)
          .eq("is_default", true)
          .limit(1)
          .maybeSingle(),
        supabase
          .from("suppliers")
          .select("id, state_code, payment_terms_days")
          .eq("business_id", ctx.businessId)
          .eq("id", parsed.data.supplierId)
          .maybeSingle(),
        supabase
          .from("business_settings")
          .select("default_gst_state_code, po_prefix")
          .eq("business_id", ctx.businessId)
          .maybeSingle(),
        supabase
          .from("inventory_items")
          .select("id, name, sku")
          .eq("business_id", ctx.businessId)
          .in(
            "id",
            parsed.data.items.map((i) => i.inventoryItemId)
          ),
      ]);

    if (!loc || !supplier) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Location or supplier not found." } };
    }

    const bizState = (bizSettings?.default_gst_state_code ?? "06") as IndianStateCode;
    const supState = (supplier.state_code || "06") as IndianStateCode;
    const invMap = new Map((invItems ?? []).map((i) => [i.id, i]));

    let taxableTotal = toDecimal(0);
    let cgstTotal = toDecimal(0);
    let sgstTotal = toDecimal(0);
    let igstTotal = toDecimal(0);
    let taxTotal = toDecimal(0);
    let grandTotal = toDecimal(0);

    const computedLines = parsed.data.items.map((line) => {
      const baseAmt = roundMoney(toDecimal(line.orderedQty).times(toDecimal(line.unitPrice)));
      const gst = calculateGST({
        amount: baseAmt,
        ratePercent: line.gstRatePercent,
        supplierStateCode: supState,
        placeOfSupplyStateCode: bizState,
      });
      taxableTotal = taxableTotal.plus(gst.taxableValue);
      cgstTotal = cgstTotal.plus(gst.cgstAmount);
      sgstTotal = sgstTotal.plus(gst.sgstAmount);
      igstTotal = igstTotal.plus(gst.igstAmount);
      taxTotal = taxTotal.plus(gst.totalTax);
      grandTotal = grandTotal.plus(gst.grossAmount);
      const itemMeta = invMap.get(line.inventoryItemId);
      return {
        inventory_item_id: line.inventoryItemId,
        unit_id: line.unitId,
        item_name_snapshot: itemMeta?.name ?? "Item",
        sku_snapshot: itemMeta?.sku ?? "",
        ordered_qty: Number(line.orderedQty),
        unit_price: Number(line.unitPrice),
        gst_rate_percent: Number(line.gstRatePercent || 0),
        taxable_amount: Number(gst.taxableValue),
        cgst_amount: Number(gst.cgstAmount),
        sgst_amount: Number(gst.sgstAmount),
        igst_amount: Number(gst.igstAmount),
        line_total: Number(gst.grossAmount),
      };
    });

    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const poNumber = `${bizSettings?.po_prefix ?? "PO"}-${stamp}-${Math.floor(Math.random() * 900 + 100)}`;

    const { data: po, error: poErr } = await supabase
      .from("purchase_orders")
      .insert({
        business_id: ctx.businessId,
        location_id: loc.id,
        supplier_id: supplier.id,
        po_number: poNumber,
        expected_date: parsed.data.expectedDate || null,
        status: "approved",
        supplier_state_code: supplier.state_code,
        subtotal: Number(roundMoney(taxableTotal).toFixed(2)),
        taxable_amount: Number(roundMoney(taxableTotal).toFixed(2)),
        cgst_amount: Number(roundMoney(cgstTotal).toFixed(2)),
        sgst_amount: Number(roundMoney(sgstTotal).toFixed(2)),
        igst_amount: Number(roundMoney(igstTotal).toFixed(2)),
        tax_amount: Number(roundMoney(taxTotal).toFixed(2)),
        total_amount: Number(roundMoney(grandTotal).toFixed(2)),
        payment_terms_days: supplier.payment_terms_days,
        notes: parsed.data.notes,
        created_by: ctx.userId,
        approved_by: ctx.userId,
        approved_at: new Date().toISOString(),
      })
      .select("id, po_number")
      .single();

    if (poErr || !po) {
      return { ok: false, error: { code: "CONFLICT", message: poErr?.message ?? "PO creation failed." } };
    }

    const { error: lineErr } = await supabase.from("purchase_order_items").insert(
      computedLines.map((l) => ({
        business_id: ctx.businessId,
        purchase_order_id: po.id,
        ...l,
      }))
    );

    if (lineErr) {
      return { ok: false, error: { code: "CONFLICT", message: lineErr.message } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "purchases",
      action: "create_po",
      entityType: "purchase_order",
      entityId: po.id,
      afterData: { poNumber: po.po_number, total: roundMoney(grandTotal).toFixed(2) },
    });

    revalidatePurchasePaths();
    return { ok: true, data: { poId: po.id, poNumber: po.po_number } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function receivePurchaseGoodsAction(
  input: unknown
): Promise<ActionResult<{ grnId: string; grnNumber: string; duplicate: boolean }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "purchases.receive") &&
      !userHasPermission(ctx, "inventory.receive")
    ) {
      throw new ForbiddenError("Missing permission to receive purchase goods.", "purchases");
    }

    const parsed = receiveGoodsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the GRN lines.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_receive_purchase_goods", {
      p_payload: {
        supplier_id: parsed.data.supplierId,
        purchase_order_id: parsed.data.purchaseOrderId || null,
        received_date: parsed.data.receivedDate,
        challan_number: parsed.data.challanNumber,
        qc_status: parsed.data.qcStatus,
        notes: parsed.data.notes,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
        items: parsed.data.items.map((it) => ({
          purchase_order_item_id: it.purchaseOrderItemId || null,
          inventory_item_id: it.inventoryItemId,
          unit_id: it.unitId,
          received_qty: Number(it.receivedQty),
          accepted_qty: Number(it.acceptedQty),
          unit_cost: Number(it.unitCost),
          batch_number: it.batchNumber || null,
          expiry_date: it.expiryDate || null,
        })),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { grn_id: string; grn_number: string; duplicate: boolean };
    revalidatePurchasePaths();
    return {
      ok: true,
      data: {
        grnId: res.grn_id,
        grnNumber: res.grn_number,
        duplicate: Boolean(res.duplicate),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordSupplierInvoiceAction(
  input: unknown
): Promise<ActionResult<{ invoiceId: string; billNumber: string; duplicate: boolean }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "purchases.create") &&
      !userHasPermission(ctx, "finance.post_journal")
    ) {
      throw new ForbiddenError("Missing permission to record supplier invoices.", "purchases");
    }

    const parsed = recordSupplierInvoiceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the invoice fields." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_record_supplier_invoice", {
      p_payload: {
        supplier_id: parsed.data.supplierId,
        purchase_order_id: parsed.data.purchaseOrderId || null,
        supplier_invoice_number: parsed.data.supplierInvoiceNumber,
        invoice_date: parsed.data.invoiceDate,
        due_date: parsed.data.dueDate || null,
        taxable_amount: Number(parsed.data.taxableAmount),
        tax_amount: Number(parsed.data.taxAmount || 0),
        itc_eligibility: parsed.data.itcEligibility,
        itc_reason: parsed.data.itcReason,
        auto_post: parsed.data.autoPost,
        notes: parsed.data.notes,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as {
      supplier_invoice_id: string;
      internal_bill_number: string;
      duplicate: boolean;
    };
    revalidatePurchasePaths();
    return {
      ok: true,
      data: {
        invoiceId: res.supplier_invoice_id,
        billNumber: res.internal_bill_number,
        duplicate: Boolean(res.duplicate),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordSupplierPaymentAction(
  input: unknown
): Promise<ActionResult<{ paymentId: string; paymentNumber: string }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "finance.post_journal") &&
      !userHasPermission(ctx, "finance.manage_expenses")
    ) {
      throw new ForbiddenError("Missing permission to record supplier payments.", "purchases");
    }

    const parsed = recordSupplierPaymentSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the payment details." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_record_supplier_payment", {
      p_payload: {
        supplier_id: parsed.data.supplierId,
        supplier_invoice_id: parsed.data.supplierInvoiceId || null,
        payment_date: parsed.data.paymentDate,
        amount: Number(parsed.data.amount),
        payment_method: parsed.data.paymentMethod,
        reference_number: parsed.data.referenceNumber,
        notes: parsed.data.notes,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { payment_id: string; payment_number: string };
    revalidatePurchasePaths();
    return {
      ok: true,
      data: { paymentId: res.payment_id, paymentNumber: res.payment_number },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
