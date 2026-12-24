import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/purchases";

export default function PurchasesInvoicesPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Supplier Invoices"
      pageDescription="Record supplier tax invoices, ITC eligibility, and payments."
      activeHref="/purchases/invoices"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
