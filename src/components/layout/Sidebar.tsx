"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { NAV_GROUPS, NAV_ITEMS } from "@/config/navigation";
import { BUSINESS_DEFAULTS } from "@/config/business";
import { cn } from "@/lib/utils";
import { NavIcon } from "@/components/layout/NavIcon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarContentProps {
  collapsed?: boolean;
  permissions: string[];
  businessName?: string;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

export function SidebarContent({
  collapsed = false,
  permissions,
  businessName,
  onToggleCollapse,
  onNavigate,
}: SidebarContentProps) {
  const pathname = usePathname() ?? "/dashboard";
  const permSet = new Set(permissions);

  return (
    <div className="flex h-full flex-col bg-card">
      <div
        className={cn(
          "flex h-16 items-center border-b border-border px-4 shrink-0",
          collapsed ? "justify-center px-2" : "justify-between"
        )}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-chocolate text-cream font-bold text-base shadow-xs">
            G
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-chocolate">
                {BUSINESS_DEFAULTS.appName}
              </p>
              <p className="truncate text-[11px] text-cocoa-muted">
                {businessName ?? "Ganachly"} · INR
              </p>
            </div>
          ) : null}
        </Link>

        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {onToggleCollapse && collapsed ? (
        <div className="hidden lg:flex justify-center pt-2 pb-1">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <nav
        aria-label="ERP navigation"
        className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5"
      >
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter(
            (item) =>
              item.group === group.id &&
              (item.id === "dashboard" || permSet.has(item.permission))
          );
          if (items.length === 0) return null;

          return (
            <div key={group.id} className="space-y-1">
              {!collapsed ? (
                <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-cocoa-muted/75">
                  {group.label}
                </p>
              ) : null}
              {items.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                const linkEl = (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      collapsed ? "justify-center px-2" : "",
                      active
                        ? "bg-cream text-chocolate ring-1 ring-caramel/35"
                        : "text-cocoa-muted hover:bg-sand-soft/70 hover:text-chocolate"
                    )}
                  >
                    <NavIcon
                      name={item.icon}
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-caramel-dark" : "text-cocoa-muted"
                      )}
                    />
                    {!collapsed ? (
                      <span className="truncate">{item.title}</span>
                    ) : null}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.id} delayDuration={150}>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right">{item.title}</TooltipContent>
                    </Tooltip>
                  );
                }

                return linkEl;
              })}
            </div>
          );
        })}
      </nav>

      {!collapsed ? (
        <div className="border-t border-border p-3 bg-cream-soft/70 shrink-0">
          <div className="flex items-center justify-between text-[11px] text-cocoa-muted">
            <span className="font-medium">Phase 2 · Auth &amp; RBAC</span>
            <span className="font-mono">v0.2.0</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
