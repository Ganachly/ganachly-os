import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/finance";

export default function FinanceAccountsPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Chart of Accounts"
      pageDescription="Configure assets, liabilities, equity, revenue, COGS, and expense accounts."
      activeHref="/finance/accounts"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
