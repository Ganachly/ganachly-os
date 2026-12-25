"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bell, CheckCheck, RefreshCw, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
  saveNotificationPreferenceAction,
  syncOperationalAlertsAction,
} from "../actions";
import {
  NOTIFICATION_CATEGORIES,
  type LiveAlertItem,
  type NotificationCategory,
  type NotificationPreferenceRow,
  type StoredNotificationRow,
} from "../types";

interface Props {
  liveAlerts: LiveAlertItem[];
  stored: StoredNotificationRow[];
  preferences: NotificationPreferenceRow[];
}

export function NotificationsClient({ liveAlerts, stored, preferences }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const prefMap = new Map<NotificationCategory, boolean>();
  for (const p of preferences) prefMap.set(p.category, p.inAppEnabled);

  const visibleStored = unreadOnly ? stored.filter((n) => !n.isRead) : stored;

  function syncNow() {
    startTransition(async () => {
      const res = await syncOperationalAlertsAction();
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        res.data.created > 0
          ? `Synced ${res.data.created} new alert(s) to inbox.`
          : "Inbox is already up to date."
      );
      router.refresh();
    });
  }

  function markOne(id: string) {
    startTransition(async () => {
      const res = await markNotificationReadAction({ id });
      if (!res.ok) toast.error(res.error.message);
      else router.refresh();
    });
  }

  function markAll() {
    startTransition(async () => {
      const res = await markAllNotificationsReadAction();
      if (!res.ok) toast.error(res.error.message);
      else {
        toast.success("All notifications marked as read.");
        router.refresh();
      }
    });
  }

  function togglePref(category: NotificationCategory, nextVal: boolean) {
    startTransition(async () => {
      const res = await saveNotificationPreferenceAction({
        category,
        inAppEnabled: nextVal,
      });
      if (!res.ok) toast.error(res.error.message);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <span>
          Internal notifications only. External email, SMS, and WhatsApp alerts remain disabled until an integration is explicitly connected and authorized.
        </span>
      </div>

      <Card className="border-[#4A281C]/15">
        <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
          <div>
            <CardTitle className="text-base text-[#4A281C]">
              Live Operational Alerts ({liveAlerts.length})
            </CardTitle>
            <CardDescription>
              Real-time scan across your permitted modules (low stock, expiry, dues, maintenance, tasks).
            </CardDescription>
          </div>
          <Button size="sm" onClick={syncNow} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Sync to Inbox
          </Button>
        </CardHeader>
        <CardContent>
          {liveAlerts.length === 0 ? (
            <p className="text-sm text-[#4A281C]/60">No active alerts right now.</p>
          ) : (
            <div className="grid gap-2.5 md:grid-cols-2">
              {liveAlerts.slice(0, 12).map((a) => (
                <Link
                  key={a.dedupKey}
                  href={a.actionHref || "/notifications"}
                  className="flex items-start justify-between gap-3 rounded-lg border border-[#4A281C]/10 bg-[#FFF4E3]/35 p-3 hover:bg-[#FFF4E3]/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-[#4A281C] truncate">{a.title}</div>
                    <div className="text-xs text-[#4A281C]/70 mt-0.5">{a.message}</div>
                  </div>
                  <Badge
                    variant={
                      a.severity === "critical"
                        ? "destructive"
                        : a.severity === "warning"
                          ? "warning"
                          : "secondary"
                    }
                    className="text-[10px] shrink-0"
                  >
                    {a.severity}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#4A281C] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#C58B55]" />
              Notification Inbox ({visibleStored.length})
            </h2>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={unreadOnly ? "default" : "outline"}
                onClick={() => setUnreadOnly((v) => !v)}
              >
                {unreadOnly ? "Showing Unread" : "Unread Only"}
              </Button>
              <Button size="sm" variant="outline" onClick={markAll} disabled={isPending}>
                <CheckCheck className="mr-1 h-3.5 w-3.5" />
                Mark All Read
              </Button>
            </div>
          </div>
          <div className="divide-y divide-[#4A281C]/10 rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            {visibleStored.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#4A281C]/60">
                Inbox is clear. Click &ldquo;Sync to Inbox&rdquo; to persist live operational alerts.
              </div>
            ) : (
              visibleStored.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start justify-between gap-3 p-4 ${n.isRead ? "opacity-70" : "bg-[#FFF4E3]/25"}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-[#4A281C]">{n.title}</span>
                      <Badge variant="outline" className="text-[10px] capitalize">{n.category}</Badge>
                    </div>
                    <p className="text-xs text-[#4A281C]/70 mt-0.5">{n.message}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {n.actionHref ? (
                      <Button asChild size="sm" variant="ghost">
                        <Link href={n.actionHref}>View</Link>
                      </Button>
                    ) : null}
                    {!n.isRead && (
                      <Button size="sm" variant="outline" onClick={() => markOne(n.id)} disabled={isPending}>
                        Read
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <Card className="border-[#4A281C]/15 h-fit">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">In-App Preferences</CardTitle>
            <CardDescription>Toggle which categories appear in your alerts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {NOTIFICATION_CATEGORIES.map((cat) => {
              const enabled = prefMap.get(cat.value) ?? true;
              return (
                <label
                  key={cat.value}
                  className="flex items-center justify-between gap-2 text-sm cursor-pointer"
                >
                  <span className="text-[#4A281C]">{cat.label}</span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    disabled={isPending}
                    onChange={(e) => togglePref(cat.value, e.target.checked)}
                    className="h-4 w-4 accent-[#4A281C]"
                  />
                </label>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
