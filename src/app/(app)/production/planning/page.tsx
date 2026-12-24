import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { ProductionPlansClient, listProductionPlans } from "@/modules/production";

export const dynamic = "force-dynamic";

export default async function ProductionPlanningPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "production.view")) {
    return <AccessDeniedCard permission="production.view" />;
  }
  const plans = await listProductionPlans(ctx.businessId);
  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Daily Production Planning</h1>
        <p className="text-sm text-[#4A281C]/70">
          Organise shift production targets for counter replenishment, custom orders, and event prep.
        </p>
      </div>
      <ProductionPlansClient
        plans={plans}
        canPlan={ctx.permissions.includes("production.plan")}
        todayIso={todayIso}
      />
    </div>
  );
}
