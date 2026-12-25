import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { EventDetailClient, getEventDetail } from "@/modules/events";
import { listInventoryItems } from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "events.view")) {
    return <AccessDeniedCard permission="events.view" />;
  }

  const { id } = await params;
  const event = await getEventDetail(ctx.businessId, id);
  if (!event) notFound();

  const canTransfer =
    userHasPermission(ctx, "events.manage") ||
    userHasPermission(ctx, "inventory.issue");

  const inventoryItems = canTransfer
    ? (await listInventoryItems(ctx.businessId))
        .filter((it) => it.isActive)
        .map((it) => ({
          id: it.id,
          name: it.name,
          unitCode: it.baseUnitCode,
          availableQty: it.availableQty,
        }))
    : [];

  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/events">
            <ArrowLeft className="mr-1 h-4 w-4" /> Events
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">{event.name}</h1>
            <Badge
              className={
                event.status === "settled"
                  ? "bg-emerald-100 text-emerald-800"
                  : event.status === "cancelled"
                    ? "bg-slate-100 text-slate-700"
                    : "bg-amber-100 text-amber-900"
              }
            >
              {event.status}
            </Badge>
          </div>
          <p className="text-sm text-[#4A281C]/70">
            <span className="font-mono">{event.eventCode}</span>
            {event.venue ? ` · ${event.venue}` : ""}
            {event.stallNumber ? ` (Stall ${event.stallNumber})` : ""} · {event.startDate} to {event.endDate}
          </p>
        </div>
      </div>

      <EventDetailClient
        event={event}
        inventoryItems={inventoryItems}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "events.manage")}
        canTransfer={canTransfer}
        canSettle={userHasPermission(ctx, "events.settle")}
      />
    </div>
  );
}
