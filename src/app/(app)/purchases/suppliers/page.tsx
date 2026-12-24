import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/purchases";

export default function PurchasesSuppliersPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Suppliers"
      pageDescription="Manage supplier GSTIN, contacts, credit terms, and outstanding balances."
      activeHref="/purchases/suppliers"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
