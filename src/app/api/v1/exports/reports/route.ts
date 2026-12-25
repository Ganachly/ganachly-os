import { NextResponse } from "next/server";
import { requirePermission, userHasPermission } from "@/lib/auth/session";
import { buildCsvDocument } from "@/lib/csv";
import { AppError, ForbiddenError, toSafeClientError } from "@/lib/errors";
import {
  getCustomersReport,
  getEventsReport,
  getFinanceReport,
  getInventoryReport,
  getProductionReport,
  getProductsReport,
  getSalesReport,
  resolveReportDateRange,
  type ReportKind,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

const REQUIRED_DOMAIN_PERM: Record<ReportKind, string> = {
  sales: "orders.view",
  products: "orders.view",
  inventory: "inventory.view",
  production: "production.view",
  finance: "finance.view",
  customers: "customers.view",
  events: "events.view",
};

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requirePermission("reports.export");
    const url = new URL(request.url);
    const report = (url.searchParams.get("report") ?? "sales") as ReportKind;
    const format = url.searchParams.get("format") === "excel" ? "excel" : "csv";

    if (!(report in REQUIRED_DOMAIN_PERM)) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Unsupported report type.", requestId } },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const domainPerm = REQUIRED_DOMAIN_PERM[report];
    if (!userHasPermission(ctx, domainPerm)) {
      throw new ForbiddenError(`Missing ${domainPerm} permission for this report.`, "reports");
    }

    const range = resolveReportDateRange(
      url.searchParams.get("from"),
      url.searchParams.get("to")
    );
    const bom = format === "excel";
    let csv = "";

    if (report === "sales") {
      const data = await getSalesReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["Date", "Orders", "Revenue (INR)"],
        data.daily.map((d) => [d.date, d.orders, d.revenue]),
        { bom }
      );
    } else if (report === "products") {
      const data = await getProductsReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["SKU", "Product", "Qty Sold", "Revenue (INR)", "Unit Cost", "Gross Profit", "Margin %"],
        data.products.map((p) => [p.sku, p.name, p.qtySold, p.revenue, p.unitCost, p.grossProfit, p.marginPercent]),
        { bom }
      );
    } else if (report === "inventory") {
      const data = await getInventoryReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["SKU", "Item", "Unit", "Current Qty", "Reorder Level", "Avg Cost", "Stock Value (INR)", "Low Stock"],
        data.items.map((i) => [i.sku, i.name, i.unitCode, i.currentQty, i.reorderLevel, i.avgUnitCost, i.stockValue, i.isLowStock ? "YES" : "NO"]),
        { bom }
      );
    } else if (report === "production") {
      const data = await getProductionReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["Batch No", "Date", "Recipe", "Status", "Planned Yield", "Actual Yield", "Rejected"],
        data.batches.map((b) => [b.batchNumber, b.batchDate, b.recipeName, b.status, b.plannedYield, b.actualYield, b.rejectedQty]),
        { bom }
      );
    } else if (report === "finance") {
      const data = await getFinanceReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["Expense No", "Date", "Category", "Vendor", "Amount (INR)"],
        data.recentExpenses.map((e) => [e.expenseNumber, e.expenseDate, e.category, e.vendorName, e.totalAmount]),
        { bom }
      );
    } else if (report === "customers") {
      const data = await getCustomersReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["Code", "Name", "Phone", "Orders", "Lifetime Value (INR)", "AOV (INR)"],
        data.customers.map((c) => [c.code, c.name, c.phone, c.ordersCount, c.lifetimeValue, c.averageOrderValue]),
        { bom }
      );
    } else {
      const data = await getEventsReport(ctx.businessId, range);
      csv = buildCsvDocument(
        ["Event Code", "Event Name", "Revenue", "COGS", "Wastage %", "Expenses", "Net Profit", "Variance"],
        data.events.map((e) => [e.eventCode, e.eventName, e.revenue, e.cogs, e.wastagePercent, e.expenses, e.netProfit, e.variance]),
        { bom }
      );
    }

    const fileName = `ganachly-${report}-report-${range.from}-to-${range.to}.csv`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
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
