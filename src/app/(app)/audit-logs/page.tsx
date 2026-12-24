import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { AuditLogsViewer, listAuditLogs } from "@/modules/audit-logs";

export const dynamic = "force-dynamic";

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{
    module?: string;
    severity?: string;
    search?: string;
    page?: string;
  }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "audit_logs.view")) {
    return <AccessDeniedCard permission="audit_logs.view" />;
  }

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const data = await listAuditLogs(ctx.businessId, {
    module: sp.module,
    severity: sp.severity,
    search: sp.search,
    page,
    pageSize: 25,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Strictly append-only, database-immutable record of security, user, role, settings, and future financial actions."
        badge="Immutable · RLS Protected"
      />
      <AuditLogsViewer
        rows={data.rows}
        total={data.total}
        page={data.page}
        pageSize={data.pageSize}
        modules={data.modules}
        initialFilters={{
          module: sp.module ?? "all",
          severity: sp.severity ?? "all",
          search: sp.search ?? "",
        }}
      />
    </div>
  );
}
