import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/customers";

export default function CustomersLoyaltyPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Customer Loyalty"
      pageDescription="Manage loyalty points ledger, rewards, and redemption rules."
      activeHref="/customers/loyalty"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
