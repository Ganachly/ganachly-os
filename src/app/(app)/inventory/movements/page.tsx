import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/inventory";

export default function InventoryMovementsPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Stock Movements"
      pageDescription="Immutable ledger of every receipt, issue, transfer, and adjustment."
      activeHref="/inventory/movements"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
