import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/finance";

export default function FinanceExpensesPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Expenses"
      pageDescription="Track rent, electricity, salaries, packaging, repairs, and recurring bills."
      activeHref="/finance/expenses"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
