import Link from "next/link";
import { ArrowRight, Users, Shield, Building2, Lock, Plug, Receipt } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { getAdminKeyStatus, isGeminiConfigured, isSupabaseConfigured } from "@/lib/env";
import { getSettingsOverviewCounts } from "@/modules/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "settings.view")) {
    return <AccessDeniedCard permission="settings.view" />;
  }

  const counts = await getSettingsOverviewCounts(ctx.businessId);
  const adminKeyStatus = getAdminKeyStatus();
  const navTabs = NAV_ITEMS.find((i) => i.id === "settings")?.children ?? [];

  const cards = [
    {
      title: "Business Profile",
      href: "/settings/business",
      icon: Building2,
      desc: "Legal name, GSTIN, FSSAI, prefixes & negative-stock policy.",
      badge: "Haryana (06)",
    },
    {
      title: "User Management",
      href: "/settings/users",
      icon: Users,
      desc: "Admin-only staff accounts, invitations & deactivation.",
      badge: `${counts.activeUsers} active · ${counts.pendingInvites} pending`,
    },
    {
      title: "Roles & Permissions",
      href: "/settings/roles",
      icon: Shield,
      desc: "9 built-in roles, custom roles & granular RBAC matrix.",
      badge: `${counts.rolesCount} active roles`,
    },
    {
      title: "Tax (GST) Rules",
      href: "/settings/tax",
      icon: Receipt,
      desc: "Effective-dated GST rates & HSN/SAC defaults (Phase 5).",
      badge: "Phase 5",
    },
    {
      title: "Integrations",
      href: "/settings/integrations",
      icon: Plug,
      desc: "Supabase project, Secret key check & Google Gemini AI.",
      badge:
        isSupabaseConfigured() && adminKeyStatus === "valid"
          ? "Core Ready"
          : "Action Needed",
    },
    {
      title: "Security & MFA",
      href: "/settings/security",
      icon: Lock,
      desc: "Password changes, TOTP authenticator & session timeout.",
      badge: isGeminiConfigured() ? "Gemini Ready" : "MFA Ready",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings Overview"
        description="Manage Ganachly OS business profile, staff access, roles, integrations, and security policies."
        badge={`${counts.enabledFlags}/${counts.totalFlags} flags active`}
        tabs={navTabs}
        activeHref="/settings"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.href} href={c.href} className="group">
              <Card className="h-full transition-colors hover:border-caramel/60 hover:bg-cream-soft/50">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream text-chocolate">
                      <Icon className="h-4 w-4" />
                    </div>
                    <Badge variant="outline" className="text-[11px]">
                      {c.badge}
                    </Badge>
                  </div>
                  <CardTitle className="mt-3 flex items-center justify-between text-base">
                    <span>{c.title}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-chocolate transition-colors" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{c.desc}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
