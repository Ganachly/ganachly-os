"use client";

import { useState } from "react";
import { SidebarContent } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { GlobalSearchDialog } from "@/components/layout/GlobalSearchDialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { UserNavSummary } from "@/lib/auth/session";

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: UserNavSummary;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full bg-background">
        <aside
          className={cn(
            "hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border transition-[width] duration-200 sticky top-0 h-screen",
            sidebarCollapsed ? "w-[68px]" : "w-64"
          )}
        >
          <SidebarContent
            collapsed={sidebarCollapsed}
            permissions={user.permissions}
            businessName={user.businessName}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          />
        </aside>

        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent side="left" className="p-0">
            <SheetTitle>Ganachly OS Navigation</SheetTitle>
            <SidebarContent
              permissions={user.permissions}
              businessName={user.businessName}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            user={user}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
          />
          <main className="flex-1 px-4 py-6 lg:px-8 max-w-[1440px] w-full mx-auto">
            {children}
          </main>
        </div>

        <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      </div>
    </TooltipProvider>
  );
}
