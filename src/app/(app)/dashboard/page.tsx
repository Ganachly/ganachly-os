import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  ShieldCheck,
  Sparkles,
  Layers,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { WidgetErrorBoundary } from "@/components/shared/ModuleErrorBoundary";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/config/navigation";
import { BUSINESS_DEFAULTS } from "@/config/business";
import { getIndianFinancialYear, formatISTDate } from "@/lib/datetime";
import {
  isAdminKeyConfigured,
  isGeminiConfigured,
  isSupabaseConfigured,
} from "@/lib/env";

export const dynamic = "force-dynamic";

function SystemReadinessWidget() {
  const supabaseReady = isSupabaseConfigured();
  const adminKeyReady = isAdminKeyConfigured();
  const geminiReady = isGeminiConfigured();

  const checks = [
    {
      label: "Supabase Project (ap-south-1)",
      status: supabaseReady ? "Configured" : "Pending",
      ok: supabaseReady,
      detail: supabaseReady
        ? "URL & publishable key loaded in server env."
        : "Set NEXT_PUBLIC_SUPABASE_URL & publishable key.",
    },
    {
      label: "Service Role Key (Server Only)",
      status: adminKeyReady ? "Configured" : "Add for Phase 2",
      ok: adminKeyReady,
      detail: adminKeyReady
        ? "Ready for admin user provisioning."
        : "Needed in Phase 2 for Owner-only user creation.",
    },
    {
      label: "Google Gemini AI Key",
      status: geminiReady ? "Configured" : "Add for Phase 7",
      ok: geminiReady,
      detail: geminiReady
        ? "AI Business Assistant credentials present."
        : "Graceful fallback active until GEMINI_API_KEY is set.",
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Database className="h-4 w-4 text-caramel-dark" />
          Platform &amp; Integration Status
        </CardTitle>
        <CardDescription>Live server environment checks</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {checks.map((item) => (
          <div
            key={item.label}
            className="flex items-start justify-between gap-3 rounded-lg border border-border bg-cream-soft/40 p-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">{item.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
            </div>
            <Badge variant={item.ok ? "success" : "warning"}>{item.status}</Badge>
          </div>
        ))}
        <div className="pt-1">
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href="/api/health" target="_blank">
              Inspect /api/health JSON
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function BusinessProfileWidget() {
  const fy = getIndianFinancialYear();
  const todayIST = formatISTDate(new Date());

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-caramel-dark" />
          Business Configuration
        </CardTitle>
        <CardDescription>Verified baseline defaults</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Business</span>
          <span className="font-medium text-foreground">{BUSINESS_DEFAULTS.name}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Location</span>
          <span className="font-medium text-foreground">
            {BUSINESS_DEFAULTS.city}, {BUSINESS_DEFAULTS.state} ({BUSINESS_DEFAULTS.stateCode})
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Tax Regime</span>
          <span className="font-medium text-foreground">{BUSINESS_DEFAULTS.taxRegime}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Currency &amp; Zone</span>
          <span className="font-medium text-foreground tabular-nums">
            {BUSINESS_DEFAULTS.currency} ({BUSINESS_DEFAULTS.currencySymbol}) · IST
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Financial Year</span>
          <span className="font-medium text-foreground tabular-nums">{fy.label}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Date (IST)</span>
          <span className="font-medium text-foreground tabular-nums">{todayIST}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Negative Stock</span>
          <Badge variant="secondary">Disallowed by default</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function BuildRoadmapWidget() {
  const phases = [
    { phase: 1, title: "Foundation & Multi-Page Shell", status: "Active", current: true },
    { phase: 2, title: "Supabase Auth, RBAC, RLS & Audit Logs", status: "Next", current: false },
    { phase: 3, title: "Products, Customers, Orders & POS", status: "Planned", current: false },
    { phase: 4, title: "Inventory, Recipes & Production", status: "Planned", current: false },
    { phase: 5, title: "Purchases, Double-Entry Finance & GST", status: "Planned", current: false },
    { phase: 6, title: "Events, Employees & Assets", status: "Planned", current: false },
    { phase: 7, title: "Live KPIs, Reports, Gemini AI & Vault", status: "Planned", current: false },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="h-4 w-4 text-caramel-dark" />
          Implementation Phases
        </CardTitle>
        <CardDescription>Zero fake metrics — live data starts in Phase 2+</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {phases.map((item) => (
          <div
            key={item.phase}
            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs border border-border/70 bg-card"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2
                className={
                  item.current
                    ? "h-3.5 w-3.5 text-caramel-dark shrink-0"
                    : "h-3.5 w-3.5 text-muted-foreground/45 shrink-0"
                }
              />
              <span className="truncate font-medium text-foreground">
                P{item.phase}: {item.title}
              </span>
            </div>
            <Badge variant={item.current ? "caramel" : "outline"} className="text-[10px]">
              {item.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ModuleDirectoryWidget() {
  const modules = NAV_ITEMS.filter((item) => item.id !== "dashboard");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-caramel-dark" />
              ERP Module Architecture ({modules.length} Domain Modules)
            </CardTitle>
            <CardDescription className="mt-1">
              Every module route is independently wired with error boundaries,
              loading states, and strict domain boundaries.
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="caramel">
            <Link href="/settings">
              Open Settings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {modules.map((mod) => (
            <Link
              key={mod.id}
              href={mod.href}
              className="group rounded-xl border border-border bg-cream-soft/35 p-3.5 transition-colors hover:border-caramel/50 hover:bg-cream/60"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-sm text-chocolate group-hover:text-chocolate-dark">
                  {mod.title}
                </p>
                <Badge variant="outline" className="text-[10px]">
                  P{mod.phase}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                {mod.description}
              </p>
              <p className="mt-2 text-[11px] font-mono text-cocoa-muted/80">
                {mod.children ? `${mod.children.length} routes` : "1 route"}
              </p>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ganachly OS Dashboard"
        description="Foundation control centre. Live sales, profit, inventory, and production KPIs will populate automatically once database modules connect in Phases 2–7 — no placeholder figures are shown."
        badge="Phase 1 · Foundation"
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/ai-assistant">
              <Sparkles className="h-3.5 w-3.5 text-caramel-dark" />
              AI Assistant
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <WidgetErrorBoundary title="Platform & Integration Status">
          <SystemReadinessWidget />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary title="Business Configuration">
          <BusinessProfileWidget />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary title="Implementation Phases">
          <BuildRoadmapWidget />
        </WidgetErrorBoundary>
      </div>

      <WidgetErrorBoundary title="ERP Module Directory">
        <ModuleDirectoryWidget />
      </WidgetErrorBoundary>
    </div>
  );
}
