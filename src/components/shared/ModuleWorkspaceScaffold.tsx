import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Shield } from "lucide-react";
import { NAV_ITEMS } from "@/config/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ModuleWorkspaceScaffoldProps {
  moduleId: string;
  pageTitle: string;
  pageDescription: string;
  activeHref: string;
  recordId?: string;
  plannedCapabilities: readonly string[];
  dataRules?: readonly string[];
}

export function ModuleWorkspaceScaffold({
  moduleId,
  pageTitle,
  pageDescription,
  activeHref,
  recordId,
  plannedCapabilities,
  dataRules,
}: ModuleWorkspaceScaffoldProps) {
  const navItem = NAV_ITEMS.find((item) => item.id === moduleId);
  const subRoutes = navItem?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={pageTitle}
        description={pageDescription}
        badge={navItem ? `Phase ${navItem.phase} Target` : "Foundation"}
        tabs={subRoutes}
        activeHref={activeHref}
      />

      {recordId ? (
        <Card className="border-caramel/35 bg-cream-soft/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Dynamic Record Route</CardTitle>
            <CardDescription>
              Route parameter verified:{" "}
              <span className="font-mono font-semibold text-chocolate">
                {recordId}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Live database loading and permission-checked actions will connect to
            Supabase in Phase {navItem?.phase ?? 2}.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-caramel-dark" />
                Route Ready — Backend Scheduled for Phase {navItem?.phase ?? 2}
              </CardTitle>
              <Badge variant="secondary">No mock data shown</Badge>
            </div>
            <CardDescription>
              This route is independently isolated with its own loading state,
              error boundary, and not-found handler. Database tables and live
              workflows will be implemented in the scheduled phase.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-cocoa-muted mb-2.5">
                Planned Capabilities
              </h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {plannedCapabilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-lg border border-border bg-cream-soft/40 px-3 py-2 text-sm text-foreground"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-caramel-dark mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {dataRules && dataRules.length > 0 ? (
              <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-cocoa-muted mb-2 flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" />
                  Integrity & Security Rules
                </h4>
                <ul className="space-y-1 text-xs text-cocoa-muted list-disc list-inside">
                  {dataRules.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Module Metadata</CardTitle>
            <CardDescription>Boundary & access contract</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Module ID</span>
              <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">
                {moduleId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Required Permission</span>
              <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">
                {navItem?.permission ?? `${moduleId}.view`}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Isolation</span>
              <Badge variant="success">error + loading</Badge>
            </div>
            {subRoutes.length > 0 ? (
              <div className="pt-2 border-t border-border">
                <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-muted mb-2">
                  Sub-routes
                </p>
                <div className="space-y-1">
                  {subRoutes.map((route) => (
                    <Link
                      key={route.href}
                      href={route.href}
                      className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs hover:bg-secondary text-foreground transition-colors"
                    >
                      <span>{route.title}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
