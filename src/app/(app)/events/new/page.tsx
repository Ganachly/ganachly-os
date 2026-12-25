import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { NewEventForm } from "@/modules/events";

export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "events.manage")) {
    return <AccessDeniedCard permission="events.manage" />;
  }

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">New Event / Stall</h1>
        <p className="text-sm text-[#4A281C]/70">
          Set up an exhibition, pop-up, or seasonal stall in Faridabad or NCR.
        </p>
      </div>
      <NewEventForm defaultDate={todayIST} />
    </div>
  );
}
