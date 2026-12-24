import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/reports";

export default function ReportsInventoryPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Inventory Reports"
      pageDescription="Valuation, stock movement, expiry, and wastage summaries."
      activeHref="/reports/inventory"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
