import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  EventInventoryClient,
  listAllEventTransfers,
  listEvents,
} from "@/modules/events";
import { listInventoryItems } from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function EventInventoryPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "events.view")) {
    return <AccessDeniedCard permission="events.view" />;
  }

  const canTransfer =
    userHasPermission(ctx, "events.manage") ||
    userHasPermission(ctx, "inventory.issue");

  const [events, transfers, rawInventory] = await Promise.all([
    listEvents(ctx.businessId),
    listAllEventTransfers(ctx.businessId),
    canTransfer ? listInventoryItems(ctx.businessId) : Promise.resolve([]),
  ]);

  const inventoryItems = rawInventory
    .filter((it) => it.isActive)
    .map((it) => ({
      id: it.id,
      name: it.name,
      unitCode: it.baseUnitCode,
      availableQty: it.availableQty,
    }));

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
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Event Stock Transfers</h1>
        <p className="text-sm text-[#4A281C]/70">
          Track stock moved from main inventory to stalls and reconciled on return. Transfers never count as sales.
        </p>
      </div>
      <EventInventoryClient
        events={events}
        inventoryItems={inventoryItems}
        transfers={transfers}
        canTransfer={canTransfer}
      />
    </div>
  );
}
