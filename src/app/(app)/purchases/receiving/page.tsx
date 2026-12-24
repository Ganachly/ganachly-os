import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/purchases";

export default function PurchasesReceivingPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Goods Receiving (GRN)"
      pageDescription="Record partial or full goods receipts directly into inventory batches."
      activeHref="/purchases/receiving"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
