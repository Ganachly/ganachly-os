import Link from "next/link";
import type { NavSubItem } from "@/config/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  tabs?: readonly NavSubItem[];
  activeHref?: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badge,
  tabs,
  activeHref,
  actions,
}: PageHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-chocolate">
              {title}
            </h1>
            {badge ? <Badge variant="caramel">{badge}</Badge> : null}
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl">
            {description}
          </p>
        </div>
        {actions ? <div className="flex items-center gap-2 shrink-0">{actions}</div> : null}
      </div>

      {tabs && tabs.length > 0 ? (
        <nav
          aria-label={`${title} sections`}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border"
        >
          {tabs.map((tab) => {
            const isActive = activeHref === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "whitespace-nowrap rounded-t-lg px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-[1px]",
                  isActive
                    ? "border-caramel text-chocolate bg-cream/60"
                    : "border-transparent text-muted-foreground hover:text-chocolate hover:bg-sand-soft/50"
                )}
              >
                {tab.title}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
