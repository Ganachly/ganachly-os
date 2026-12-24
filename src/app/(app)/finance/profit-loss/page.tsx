import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/finance";

export default function FinanceProfitLossPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Profit & Loss"
      pageDescription="Revenue, COGS, gross margin, operating expenses, and net profit."
      activeHref="/finance/profit-loss"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
