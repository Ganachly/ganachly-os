import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  NotificationsClient,
  listLiveOperationalAlerts,
  listNotificationPreferences,
  listStoredNotifications,
} from "@/modules/notifications";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "notifications.view")) {
    return <AccessDeniedCard permission="notifications.view" />;
  }

  const [liveAlerts, stored, preferences] = await Promise.all([
    listLiveOperationalAlerts(ctx),
    listStoredNotifications(ctx.businessId),
    listNotificationPreferences(ctx.businessId, ctx.userId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">
          Notifications &amp; Reminders
        </h1>
        <p className="text-sm text-[#4A281C]/70">
          Permission-filtered operational alerts across orders, inventory, expiry, payables, maintenance, and tasks.
        </p>
      </div>
      <NotificationsClient
        liveAlerts={liveAlerts}
        stored={stored}
        preferences={preferences}
      />
    </div>
  );
}
