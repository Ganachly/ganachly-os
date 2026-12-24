"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR, subMoney } from "@/lib/decimal";
import { calculateGST } from "@/lib/gst";
import type { ProductRow } from "../types";

export function PricingTable({ products }: { products: ProductRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">GST &amp; Margin Breakdown (Haryana 06)</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {products.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No products configured yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-cream-soft/40 text-left text-xs uppercase text-cocoa-muted">
                  <th className="py-2.5 pl-4 pr-4">Product</th>
                  <th className="py-2.5 pr-4 text-right">Selling</th>
                  <th className="py-2.5 pr-4 text-right">Taxable</th>
                  <th className="py-2.5 pr-4 text-right">CGST+SGST</th>
                  <th className="py-2.5 pr-4 text-right">Cost</th>
                  <th className="py-2.5 pr-4 text-right">Gross Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {products.map((p) => {
                  const gst = calculateGST({
                    amount: p.sellingPrice,
                    ratePercent: p.gstRatePercent,
                    priceIncludesTax: p.taxInclusive,
                  });
                  const profit = subMoney(gst.taxableValue, p.costPrice);
                  return (
                    <tr key={p.id} className="hover:bg-sand-soft/25">
                      <td className="py-3 pl-4 pr-4">
                        <Link href={`/products/${p.id}`} className="font-medium hover:underline">
                          {p.name}
                        </Link>
                        <span className="block text-xs font-mono text-muted-foreground">
                          {p.sku} · {p.gstRatePercent}% GST
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">{formatINR(gst.grossAmount)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{formatINR(gst.taxableValue)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-xs">
                        {formatINR(gst.cgstAmount)} + {formatINR(gst.sgstAmount)}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">{formatINR(p.costPrice)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium">
                        {formatINR(profit)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
