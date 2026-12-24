import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { AppError, toSafeClientError } from "@/lib/errors";
import {
  buildGstCsv,
  getGstPurchaseRegister,
  getGstSalesRegister,
} from "@/modules/gst";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requirePermission("gst.export");
    const url = new URL(request.url);
    const kind = url.searchParams.get("type") ?? "sales";

    if (kind === "purchases") {
      const purchases = await getGstPurchaseRegister(ctx.businessId);
      const csv = buildGstCsv(
        [
          "Bill No",
          "Supplier Invoice No",
          "Invoice Date",
          "Supplier Name",
          "GSTIN",
          "State Code",
          "Taxable Value",
          "CGST",
          "SGST",
          "IGST",
          "Total Tax",
          "Total Amount",
          "ITC Eligibility",
        ],
        purchases.map((p) => [
          p.billNumber,
          p.supplierInvoiceNumber,
          p.invoiceDate,
          p.supplierName,
          p.supplierGstin,
          p.supplierStateCode,
          p.taxableAmount,
          p.cgstAmount,
          p.sgstAmount,
          p.igstAmount,
          p.totalTax,
          p.totalAmount,
          p.itcEligibility,
        ])
      );
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="ganachly-gst-purchase-register.csv"',
          "Cache-Control": "no-store",
          "x-request-id": requestId,
        },
      });
    }

    const sales = await getGstSalesRegister(ctx.businessId);
    const csv = buildGstCsv(
      [
        "Invoice No",
        "Invoice Date",
        "Customer Name",
        "Place of Supply",
        "Taxable Value",
        "CGST",
        "SGST",
        "IGST",
        "Total Tax",
        "Total Amount",
      ],
      sales.map((s) => [
        s.invoiceNumber,
        s.invoiceDate,
        s.customerName,
        s.placeOfSupplyStateCode,
        s.taxableAmount,
        s.cgstAmount,
        s.sgstAmount,
        s.igstAmount,
        s.totalTax,
        s.totalAmount,
      ])
    );

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ganachly-gst-sales-register.csv"',
        "Cache-Control": "no-store",
        "x-request-id": requestId,
      },
    });
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}
