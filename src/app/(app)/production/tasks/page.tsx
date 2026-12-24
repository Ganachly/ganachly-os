import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { ProductionTasksClient, listProductionTasks } from "@/modules/production";

export const dynamic = "force-dynamic";

export default async function ProductionTasksPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "production.view")) {
    return <AccessDeniedCard permission="production.view" />;
  }
  const tasks = await listProductionTasks(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Kitchen Tasks</h1>
        <p className="text-sm text-[#4A281C]/70">
          Stage-by-stage checklist generated for each production batch (prep, mixing, baking, cooling, QC).
        </p>
      </div>
      <ProductionTasksClient
        tasks={tasks}
        canExecute={ctx.permissions.includes("production.execute")}
      />
    </div>
  );
}
