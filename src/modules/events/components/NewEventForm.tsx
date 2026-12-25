"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createEventAction } from "../actions";

interface Props {
  defaultDate: string;
}

export function NewEventForm({ defaultDate }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [eventCode, setEventCode] = useState("");
  const [name, setName] = useState("");
  const [venue, setVenue] = useState("");
  const [stallNumber, setStallNumber] = useState("");
  const [startDate, setStartDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState(defaultDate);
  const [budgetAmount, setBudgetAmount] = useState("0");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createEventAction({
        eventCode,
        name,
        venue,
        stallNumber,
        startDate,
        endDate,
        budgetAmount: budgetAmount || "0",
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Event created.");
      router.push(`/events/${res.data.id}`);
      router.refresh();
    });
  }

  return (
    <Card className="max-w-2xl border-[#4A281C]/15">
      <CardHeader>
        <CardTitle className="text-[#4A281C]">Event / Stall Details</CardTitle>
        <CardDescription>
          Register an exhibition, food festival, pop-up, or stall. Stock transferred later is tracked separately from sales until settlement.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-code">Event Code *</Label>
              <Input
                id="event-code"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value.toUpperCase())}
                placeholder="EVT-2026-01"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="event-name">Event Name *</Label>
              <Input
                id="event-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Surajkund Craft Fair Stall"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-venue">Venue</Label>
              <Input
                id="event-venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Faridabad, Haryana"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="event-stall">Stall Number</Label>
              <Input
                id="event-stall"
                value={stallNumber}
                onChange={(e) => setStallNumber(e.target.value)}
                placeholder="B-14"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="start-date">Start Date *</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="end-date">End Date *</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="budget">Budget (₹)</Label>
              <Input
                id="budget"
                type="number"
                min="0"
                step="0.01"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Setup notes, power supply, refrigeration requirements..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => router.push("/events")}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]"
            >
              {isPending ? "Creating..." : "Create Event"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
