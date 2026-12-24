import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/inventory";

export default function InventoryAdjustmentsPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Stock Adjustments"
      pageDescription="Physical counts, audited adjustments, and negative-stock overrides."
      activeHref="/inventory/adjustments"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
