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
import { getAdminKeyStatus, isGeminiConfigured, isSupabaseConfigured } from "@/lib/env";
import { requirePageAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function SystemReadinessWidget() {
  const supabaseReady = isSupabaseConfigured();
  const adminKeyStatus = getAdminKeyStatus();
  const geminiReady = isGeminiConfigured();

  const checks = [
    {
      label: "Supabase Project (ap-south-1)",
      status: supabaseReady ? "Connected" : "Pending",
      variant: supabaseReady ? ("success" as const) : ("warning" as const),
      detail: supabaseReady
        ? "RLS migrations applied & live auth active."
        : "Set NEXT_PUBLIC_SUPABASE_URL & publishable key.",
    },
    {
      label: "Server Admin Key (Service Role)",
      status:
        adminKeyStatus === "valid"
          ? "Configured"
          : adminKeyStatus === "invalid_publishable_key"
          ? "Invalid Key"
          : "Missing",
      variant:
        adminKeyStatus === "valid"
          ? ("success" as const)
          : ("warning" as const),
      detail:
        adminKeyStatus === "valid"
          ? "Ready for Owner-only direct user creation."
          : adminKeyStatus === "invalid_publishable_key"
          ? "Replace sb_publishable_... with sb_secret_... in .env.local."
          : "Add SUPABASE_SERVICE_ROLE_KEY to .env.local.",
    },
    {
      label: "Google Gemini AI Key",
      status: geminiReady ? "Configured" : "Add for Phase 7",
      variant: geminiReady ? ("success" as const) : ("secondary" as const),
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
            <Badge variant={item.variant}>{item.status}</Badge>
          </div>
        ))}
        <div className="pt-1 flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href="/settings/integrations">
              Integrations
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href="/api/health" target="_blank">
              /api/health
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function BusinessProfileWidget({
  fullName,
  roleLabel,
}: {
  fullName: string;
  roleLabel: string;
}) {
  const fy = getIndianFinancialYear();
  const todayIST = formatISTDate(new Date());

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-caramel-dark" />
          Session &amp; Business Profile
        </CardTitle>
        <CardDescription>Verified baseline defaults</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Signed in as</span>
          <span className="font-medium text-foreground truncate">{fullName}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Role</span>
          <Badge variant="caramel" className="text-[11px]">{roleLabel}</Badge>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Location</span>
          <span className="font-medium text-foreground">
            {BUSINESS_DEFAULTS.city}, {BUSINESS_DEFAULTS.state} ({BUSINESS_DEFAULTS.stateCode})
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
    { phase: 1, title: "Foundation & Multi-Page Shell", status: "Done", done: true },
    { phase: 2, title: "Supabase Auth, RBAC, RLS & Audit Logs", status: "Active", done: false },
    { phase: 3, title: "Products, Customers, Orders & POS", status: "Next", done: false },
    { phase: 4, title: "Inventory, Recipes & Production", status: "Planned", done: false },
    { phase: 5, title: "Purchases, Double-Entry Finance & GST", status: "Planned", done: false },
    { phase: 6, title: "Events, Employees & Assets", status: "Planned", done: false },
    { phase: 7, title: "Live KPIs, Reports, Gemini AI & Vault", status: "Planned", done: false },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock className="h-4 w-4 text-caramel-dark" />
          Implementation Phases
        </CardTitle>
        <CardDescription>Zero fake metrics — operational data starts in Phase 3</CardDescription>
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
                  item.done
                    ? "h-3.5 w-3.5 text-emerald-700 shrink-0"
                    : item.status === "Active"
                    ? "h-3.5 w-3.5 text-caramel-dark shrink-0"
                    : "h-3.5 w-3.5 text-muted-foreground/45 shrink-0"
                }
              />
              <span className="truncate font-medium text-foreground">
                P{item.phase}: {item.title}
              </span>
            </div>
            <Badge
              variant={
                item.done ? "success" : item.status === "Active" ? "caramel" : "outline"
              }
              className="text-[10px]"
            >
              {item.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ModuleDirectoryWidget({ permissions }: { permissions: string[] }) {
  const permSet = new Set(permissions);
  const modules = NAV_ITEMS.filter(
    (item) => item.id !== "dashboard" && permSet.has(item.permission)
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-caramel-dark" />
              Authorised ERP Modules ({modules.length})
            </CardTitle>
            <CardDescription className="mt-1">
              Filtered strictly by your active role permissions in PostgreSQL.
            </CardDescription>
          </div>
          {permSet.has("settings.view") ? (
            <Button asChild size="sm" variant="caramel">
              <Link href="/settings">
                Open Settings
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : null}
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
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default async function DashboardPage() {
  const ctx = await requirePageAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ganachly OS Dashboard"
        description="Authenticated control centre. Live sales, profit, inventory, and production KPIs populate automatically once operational modules launch in Phases 3–7."
        badge="Phase 2 · Auth & RBAC"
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
        <WidgetErrorBoundary title="Session & Business Profile">
          <BusinessProfileWidget
            fullName={ctx.fullName}
            roleLabel={ctx.roleNames[0] ?? "Staff"}
          />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary title="Implementation Phases">
          <BuildRoadmapWidget />
        </WidgetErrorBoundary>
      </div>

      <WidgetErrorBoundary title="Authorised ERP Modules">
        <ModuleDirectoryWidget permissions={ctx.permissions} />
      </WidgetErrorBoundary>
    </div>
  );
}
