import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  FeedbackManager,
  listCustomerFeedback,
  listCustomers,
} from "@/modules/customers";

export const dynamic = "force-dynamic";

export default async function CustomersFeedbackPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "customers.view")) {
    return <AccessDeniedCard permission="customers.view" />;
  }

  const [customers, feedback] = await Promise.all([
    listCustomers(ctx.businessId),
    listCustomerFeedback(ctx.businessId),
  ]);
  const tabs = NAV_ITEMS.find((i) => i.id === "customers")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Feedback"
        description="Capture post-order ratings, packaging notes, and follow-up resolution status."
        badge={`${feedback.length} Entries`}
        tabs={tabs}
        activeHref="/customers/feedback"
      />
      <FeedbackManager
        customers={customers}
        feedback={feedback}
        canManage={userHasPermission(ctx, "customers.manage")}
      />
    </div>
  );
}
