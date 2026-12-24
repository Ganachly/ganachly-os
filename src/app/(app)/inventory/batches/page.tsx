import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/inventory";

export default function InventoryBatchesPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Inventory Batches"
      pageDescription="Batch-level stock tracking with FEFO expiry sequencing."
      activeHref="/inventory/batches"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
