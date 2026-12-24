import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { listCustomers } from "@/modules/customers";
import { AppError, toSafeClientError } from "@/lib/errors";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  try {
    const ctx = await requirePermission("customers.export");
    const customers = await listCustomers(ctx.businessId);
    const header = [
      "Customer Code",
      "Full Name",
      "Phone",
      "Email",
      "Source",
      "State Code",
      "Marketing Consent",
      "Orders",
      "Total Spent (INR)",
      "Loyalty Points",
    ].join(",");

    const lines = customers.map((c) =>
      [
        csvCell(c.customerCode),
        csvCell(c.fullName),
        csvCell(c.phone),
        csvCell(c.email),
        csvCell(c.source),
        csvCell(c.stateCode),
        csvCell(c.marketingConsent ? "Yes" : "No"),
        csvCell(c.orderCount),
        csvCell(c.totalSpent),
        csvCell(c.loyaltyPoints),
      ].join(",")
    );

    const csv = [header, ...lines].join("\r\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ganachly-customers.csv"',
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
