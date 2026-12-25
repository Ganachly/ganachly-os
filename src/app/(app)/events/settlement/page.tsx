import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  EventSettlementClient,
  getEventDetail,
  listEvents,
} from "@/modules/events";

export const dynamic = "force-dynamic";

export default async function EventSettlementPage({
  searchParams,
}: {
  searchParams: Promise<{ eventId?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "events.view")) {
    return <AccessDeniedCard permission="events.view" />;
  }

  const { eventId } = await searchParams;
  const allEvents = await listEvents(ctx.businessId);
  const openEvents = allEvents.filter(
    (e) => e.status !== "settled" && e.status !== "cancelled"
  );

  const selectedId = eventId ?? openEvents[0]?.id;
  const selectedEvent = selectedId
    ? await getEventDetail(ctx.businessId, selectedId)
    : null;
  const validSelected =
    selectedEvent && selectedEvent.status !== "settled" && selectedEvent.status !== "cancelled"
      ? selectedEvent
      : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/events">
            <ArrowLeft className="mr-1 h-4 w-4" /> Events
          </Link>
        </Button>
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Event Settlement</h1>
        <p className="text-sm text-[#4A281C]/70">
          Reconcile sold, returned, and wasted quantities alongside cash and UPI collections to lock final profitability.
        </p>
      </div>
      <EventSettlementClient
        openEvents={openEvents}
        selectedEvent={validSelected}
        canSettle={userHasPermission(ctx, "events.settle")}
      />
    </div>
  );
}
