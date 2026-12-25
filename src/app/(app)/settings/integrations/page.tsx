import { AlertTriangle, CheckCircle2, Database, KeyRound, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  getAdminKeyStatus,
  getServerEnv,
  isGeminiConfigured,
  isSupabaseConfigured,
} from "@/lib/env";
import { FeatureFlagsManager, listFeatureFlags } from "@/modules/settings";

export const dynamic = "force-dynamic";

export default async function SettingsIntegrationsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "settings.view")) {
    return <AccessDeniedCard permission="settings.view" />;
  }

  const supabaseReady = isSupabaseConfigured();
  const adminKeyStatus = getAdminKeyStatus();
  const geminiReady = isGeminiConfigured();
  const serverEnv = getServerEnv();
  const flags = await listFeatureFlags(ctx.businessId);
  const canManage = userHasPermission(ctx, "settings.manage");
  const navTabs = NAV_ITEMS.find((i) => i.id === "settings")?.children ?? [];

  const items = [
    {
      title: "Supabase PostgreSQL & Auth",
      icon: Database,
      ok: supabaseReady,
      badge: supabaseReady ? "Connected" : "Missing",
      variant: supabaseReady ? ("success" as const) : ("destructive" as const),
      description:
        "Primary database, Auth, RLS, and private Storage (ganachly-private-docs) in ap-south-1 (Mumbai). Configured via NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    },
    {
      title: "Server Admin Key (Service Role)",
      icon: KeyRound,
      ok: adminKeyStatus === "valid",
      badge:
        adminKeyStatus === "valid"
          ? "Configured"
          : adminKeyStatus === "invalid_publishable_key"
          ? "Invalid Key Type"
          : "Missing",
      variant:
        adminKeyStatus === "valid"
          ? ("success" as const)
          : ("warning" as const),
      description:
        adminKeyStatus === "invalid_publishable_key"
          ? "SUPABASE_SERVICE_ROLE_KEY in .env.local currently holds a publishable key (sb_publishable_...). Replace it with your Supabase Secret key (sb_secret_...) or legacy service_role JWT."
          : adminKeyStatus === "missing"
          ? "Add SUPABASE_SERVICE_ROLE_KEY (sb_secret_...) to .env.local for Owner-only user creation and private storage signed URLs."
          : "Valid server-only key detected. Never exposed to browser bundles.",
    },
    {
      title: "Google Gemini AI Assistant",
      icon: Sparkles,
      ok: geminiReady,
      badge: geminiReady ? `Ready (${serverEnv.GEMINI_MODEL})` : "Key Not Set",
      variant: geminiReady ? ("success" as const) : ("secondary" as const),
      description: geminiReady
        ? `Server-only GEMINI_API_KEY configured using model ${serverEnv.GEMINI_MODEL}. Read-only queries strictly respect user RBAC permissions.`
        : `Add server-only GEMINI_API_KEY (never NEXT_PUBLIC_) and optional GEMINI_MODEL=${serverEnv.GEMINI_MODEL} to .env.local (or Vercel env vars). All other ERP modules keep working without it.`,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations & Feature Flags"
        description="Inspect live server-side integration status and control module feature flags. Secret values are never displayed."
        tabs={navTabs}
        activeHref="/settings/integrations"
      />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream text-chocolate">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant={item.variant}>
                    {item.ok ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertTriangle className="h-3 w-3" />
                    )}
                    {item.badge}
                  </Badge>
                </div>
                <CardTitle className="mt-3 text-base">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-xs leading-relaxed">
                  {item.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <FeatureFlagsManager flags={flags} canManage={canManage} />
    </div>
  );
}
