import Link from "next/link";
import {
  TrendingUp,
  Package,
  Boxes,
  ChefHat,
  Landmark,
  Users,
  Store,
  ArrowRight,
} from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) {
    return <AccessDeniedCard permission="reports.view" />;
  }

  const suites = [
    {
      title: "Sales Report",
      href: "/reports/sales",
      icon: TrendingUp,
      perm: "orders.view",
      desc: "Daily sales, channel & payment method breakdown, billed vs collected, AOV.",
    },
    {
      title: "Products Profitability",
      href: "/reports/products",
      icon: Package,
      perm: "orders.view",
      desc: "Units sold, revenue, recipe cost basis, gross profit & margins.",
    },
    {
      title: "Inventory Valuation",
      href: "/reports/inventory",
      icon: Boxes,
      perm: "inventory.view",
      desc: "On-hand stock valuation, low-stock items, expiring batches & wastage.",
    },
    {
      title: "Production Efficiency",
      href: "/reports/production",
      icon: ChefHat,
      perm: "production.view",
      desc: "Planned vs actual yield efficiency, rejected units & wastage cost.",
    },
    {
      title: "Finance Summary",
      href: "/reports/finance",
      icon: Landmark,
      perm: "finance.view",
      desc: "Accrual expenses by category, receivables & supplier payables.",
    },
    {
      title: "Customers & LTV",
      href: "/reports/customers",
      icon: Users,
      perm: "customers.view",
      desc: "Lifetime value, order counts, AOV & repeat customer rate.",
    },
    {
      title: "Events Profitability",
      href: "/reports/events",
      icon: Store,
      perm: "events.view",
      desc: "Settled stall revenue, COGS, wastage %, expenses & net profit.",
    },
  ].filter((s) => userHasPermission(ctx, s.perm));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">
          Reports &amp; Business Intelligence
        </h1>
        <p className="text-sm text-[#4A281C]/70">
          Real database-backed analytics with explicit accounting basis labels, CSV, Excel-compatible CSV, and Print/PDF exports.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {suites.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.href} href={s.href} className="group">
              <Card className="h-full border-[#4A281C]/15 transition-colors hover:border-[#C58B55] hover:bg-[#FFF4E3]/40">
                <CardHeader className="pb-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF4E3] text-[#4A281C]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <CardTitle className="mt-3 flex items-center justify-between text-base text-[#4A281C]">
                    <span>{s.title}</span>
                    <ArrowRight className="h-4 w-4 text-[#4A281C]/50 group-hover:text-[#4A281C]" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{s.desc}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
