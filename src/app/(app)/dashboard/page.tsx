import Link from "next/link";
import { AlertTriangle, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { WidgetErrorBoundary } from "@/components/shared/ModuleErrorBoundary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { formatISTDateTime } from "@/lib/datetime";
import {
  DashboardCharts,
  DashboardToolbar,
  getDashboardPreferences,
  loadFinanceKpis,
  loadInventoryAlerts,
  loadOrdersProductionKpis,
  loadProductPerformance,
  loadRecentActivity,
  loadSalesKpis,
  resolveDashboardDateRange,
} from "@/modules/dashboard";

export const dynamic = "force-dynamic";

function DegradedNotice({ label }: { label: string }) {
  return (
    <Card className="border-amber-200 bg-amber-50/40">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2 text-amber-900">
          <AlertTriangle className="h-4 w-4" />
          {label} temporarily unavailable
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs text-amber-900/80">
        Other dashboard widgets remain unaffected.
      </CardContent>
    </Card>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  const sp = await searchParams;
  const prefs = await getDashboardPreferences(ctx.businessId, ctx.userId);
  const range = resolveDashboardDateRange({
    preset: sp.range ?? prefs.defaultRange,
    from: sp.from,
    to: sp.to,
  });
  const hidden = new Set(prefs.hiddenWidgets);

  const canSales = userHasPermission(ctx, "orders.view") || userHasPermission(ctx, "pos.view");
  const canFinance = userHasPermission(ctx, "finance.view");
  const canOps = userHasPermission(ctx, "orders.view") || userHasPermission(ctx, "production.view");
  const canInventory = userHasPermission(ctx, "inventory.view");
  const canAudit = userHasPermission(ctx, "audit_logs.view");

  const [salesRes, financeRes, opsRes, invRes, prodPerfRes, activityRes] =
    await Promise.all([
      canSales && (!hidden.has("sales_kpis") || !hidden.has("charts"))
        ? loadSalesKpis(ctx.businessId, range)
        : Promise.resolve(null),
      canFinance && !hidden.has("finance_kpis")
        ? loadFinanceKpis(ctx.businessId, range)
        : Promise.resolve(null),
      canOps && !hidden.has("orders_production")
        ? loadOrdersProductionKpis(ctx.businessId)
        : Promise.resolve(null),
      canInventory && !hidden.has("inventory_alerts")
        ? loadInventoryAlerts(ctx.businessId)
        : Promise.resolve(null),
      canSales && !hidden.has("product_perf")
        ? loadProductPerformance(ctx.businessId, range)
        : Promise.resolve(null),
      canAudit && !hidden.has("recent_activity")
        ? loadRecentActivity(ctx.businessId)
        : Promise.resolve(null),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ganachly OS Dashboard"
        description={`Live operational KPIs for ${range.label} (IST). Zero fabricated data — figures reflect your actual PostgreSQL records.`}
        badge={ctx.roleNames[0] ?? "Staff"}
        actions={
          userHasPermission(ctx, "ai_assistant.view") ? (
            <Button asChild size="sm" variant="outline">
              <Link href="/ai-assistant">
                <Sparkles className="h-3.5 w-3.5 text-caramel-dark" />
                Ask AI Assistant
              </Link>
            </Button>
          ) : null
        }
      />

      <DashboardToolbar range={range} initialHiddenWidgets={prefs.hiddenWidgets} />

      {canSales && !hidden.has("sales_kpis") && (
        <WidgetErrorBoundary title="Sales & Order KPIs">
          {salesRes?.ok ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Today&apos;s Sales</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-[#4A281C]">{formatINR(salesRes.data.todaySales)}</div>
                  <p className="text-xs text-[#4A281C]/60">{salesRes.data.todayOrders} orders today</p>
                </CardContent>
              </Card>
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Selected Period Sales</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-[#4A281C]">{formatINR(salesRes.data.periodSales)}</div>
                  <p className="text-xs text-[#4A281C]/60">{salesRes.data.periodOrders} orders · AOV {formatINR(salesRes.data.averageOrderValue)}</p>
                </CardContent>
              </Card>
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">This Month</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-[#4A281C]">{formatINR(salesRes.data.monthSales)}</div>
                  <p className="text-xs text-[#4A281C]/60">Current calendar month</p>
                </CardContent>
              </Card>
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Financial Year Sales</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-[#4A281C]">{formatINR(salesRes.data.fySales)}</div>
                  <p className="text-xs text-[#4A281C]/60">1 Apr – 31 Mar (IST)</p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <DegradedNotice label="Sales & Order KPIs" />
          )}
        </WidgetErrorBoundary>
      )}

      {canFinance && !hidden.has("finance_kpis") && (
        <WidgetErrorBoundary title="Finance KPIs">
          {financeRes?.ok ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Expenses / Net (Rev − Exp)</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-xl font-bold font-mono text-[#4A281C]">{formatINR(financeRes.data.totalExpenses)}</div>
                  <p className="text-xs text-[#4A281C]/60">Net {formatINR(financeRes.data.netProfit)}</p>
                </CardContent>
              </Card>
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Receivables</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-xl font-bold font-mono text-[#4A281C]">{formatINR(financeRes.data.receivables)}</div>
                  <p className="text-xs text-[#4A281C]/60">Unpaid order balances</p>
                </CardContent>
              </Card>
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Payables</CardTitle></CardHeader>
                <CardContent>
                  <div className="text-xl font-bold font-mono text-[#4A281C]">{formatINR(financeRes.data.payables)}</div>
                  <p className="text-xs text-[#4A281C]/60">Supplier invoices due</p>
                </CardContent>
              </Card>
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Collections (Cash / UPI / Other)</CardTitle></CardHeader>
                <CardContent className="text-xs space-y-0.5 font-mono text-[#4A281C]">
                  <div>Cash: {formatINR(financeRes.data.cashCollected)}</div>
                  <div>UPI: {formatINR(financeRes.data.upiCollected)}</div>
                  <div>Bank/Card: {formatINR(financeRes.data.bankCollected)}</div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <DegradedNotice label="Finance KPIs" />
          )}
        </WidgetErrorBoundary>
      )}

      {canSales && !hidden.has("charts") && (
        <WidgetErrorBoundary title="Channel & Payment Charts">
          {salesRes?.ok ? (
            <DashboardCharts
              byChannel={salesRes.data.byChannel}
              byPaymentMethod={salesRes.data.byPaymentMethod}
            />
          ) : (
            <DegradedNotice label="Channel & Payment Charts" />
          )}
        </WidgetErrorBoundary>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {canOps && !hidden.has("orders_production") && (
          <WidgetErrorBoundary title="Orders & Production">
            {opsRes?.ok ? (
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-[#4A281C]">Orders &amp; Kitchen Pipeline</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-[#FFF4E3]/60 p-3">
                    <div className="text-2xl font-bold font-mono text-[#4A281C]">{opsRes.data.pendingOrders}</div>
                    <div className="text-[11px] text-[#4A281C]/70">Pending Orders</div>
                  </div>
                  <div className="rounded-lg bg-[#FFF4E3]/60 p-3">
                    <div className="text-2xl font-bold font-mono text-[#4A281C]">{opsRes.data.inProductionOrders}</div>
                    <div className="text-[11px] text-[#4A281C]/70">In Production</div>
                  </div>
                  <div className="rounded-lg bg-[#FFF4E3]/60 p-3">
                    <div className="text-2xl font-bold font-mono text-[#4A281C]">{opsRes.data.openProductionBatches}</div>
                    <div className="text-[11px] text-[#4A281C]/70">Open Batches</div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <DegradedNotice label="Orders & Production" />
            )}
          </WidgetErrorBoundary>
        )}

        {canInventory && !hidden.has("inventory_alerts") && (
          <WidgetErrorBoundary title="Inventory Alerts">
            {invRes?.ok ? (
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm text-[#4A281C]">Low-Stock &amp; Expiry Watch</CardTitle>
                  <div className="flex gap-1.5">
                    <Badge variant={invRes.data.lowStockCount > 0 ? "warning" : "success"}>
                      {invRes.data.lowStockCount} Low
                    </Badge>
                    <Badge variant={invRes.data.expiringCount > 0 ? "destructive" : "secondary"}>
                      {invRes.data.expiringCount} Expiring
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs">
                  {invRes.data.lowStockItems.length === 0 && invRes.data.expiringBatches.length === 0 ? (
                    <p className="text-[#4A281C]/60">No low-stock or 7-day expiring batches.</p>
                  ) : (
                    <>
                      {invRes.data.lowStockItems.map((it) => (
                        <div key={it.id} className="flex justify-between">
                          <span>{it.name}</span>
                          <span className="font-mono text-amber-800">{it.currentQty} / {it.reorderLevel}</span>
                        </div>
                      ))}
                      {invRes.data.expiringBatches.map((b) => (
                        <div key={b.batchNumber} className="flex justify-between">
                          <span>{b.itemName} ({b.batchNumber})</span>
                          <span className="font-mono text-rose-700">{b.expiryDate}</span>
                        </div>
                      ))}
                    </>
                  )}
                </CardContent>
              </Card>
            ) : (
              <DegradedNotice label="Inventory Alerts" />
            )}
          </WidgetErrorBoundary>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {canSales && !hidden.has("product_perf") && (
          <WidgetErrorBoundary title="Product Performance">
            {prodPerfRes?.ok ? (
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-[#4A281C]">Top-Selling &amp; Slow-Moving Products</CardTitle>
                  <CardDescription>{range.label}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div>
                    <div className="font-semibold text-[#4A281C] mb-1.5">Top Selling</div>
                    {prodPerfRes.data.topProducts.length === 0 ? (
                      <p className="text-[#4A281C]/55">No sales yet.</p>
                    ) : (
                      prodPerfRes.data.topProducts.map((p) => (
                        <div key={p.name} className="flex justify-between py-0.5">
                          <span className="truncate">{p.name}</span>
                          <span className="font-mono">{formatINR(p.revenue)}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-[#4A281C] mb-1.5">Slow Moving</div>
                    {prodPerfRes.data.slowProducts.length === 0 ? (
                      <p className="text-[#4A281C]/55">No catalogue items.</p>
                    ) : (
                      prodPerfRes.data.slowProducts.map((p) => (
                        <div key={p.sku} className="flex justify-between py-0.5">
                          <span className="truncate">{p.name}</span>
                          <span className="font-mono">{p.qtySold} sold</span>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <DegradedNotice label="Product Performance" />
            )}
          </WidgetErrorBoundary>
        )}

        {canAudit && !hidden.has("recent_activity") && (
          <WidgetErrorBoundary title="Recent Activity">
            {activityRes?.ok ? (
              <Card className="border-[#4A281C]/15">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-[#4A281C]">Recent Audit Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {activityRes.data.length === 0 ? (
                    <p className="text-[#4A281C]/55">No recent audit logs.</p>
                  ) : (
                    activityRes.data.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-2">
                        <div className="truncate">
                          <span className="font-medium capitalize text-[#4A281C]">{a.module}</span>{" "}
                          <span className="text-[#4A281C]/70">{a.action.replace(/_/g, " ")}</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#4A281C]/55 whitespace-nowrap">
                          {formatISTDateTime(a.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            ) : (
              <DegradedNotice label="Recent Activity" />
            )}
          </WidgetErrorBoundary>
        )}
      </div>
    </div>
  );
}
