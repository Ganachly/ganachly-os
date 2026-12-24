import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  QualityChecksClient,
  listProductionBatches,
  listQualityChecks,
} from "@/modules/production";

export const dynamic = "force-dynamic";

export default async function ProductionQualityPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "production.view")) {
    return <AccessDeniedCard permission="production.view" />;
  }
  const [checks, batches] = await Promise.all([
    listQualityChecks(ctx.businessId),
    listProductionBatches(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Quality Checks (QC)</h1>
        <p className="text-sm text-[#4A281C]/70">
          Record appearance, taste, texture, weight, and temperature checks for baked batches.
        </p>
      </div>
      <QualityChecksClient
        checks={checks}
        batches={batches}
        canQc={ctx.permissions.includes("production.qc") || ctx.permissions.includes("production.plan")}
      />
    </div>
  );
}
