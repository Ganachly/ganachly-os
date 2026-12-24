import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/recipes";

export default function RecipesCostingPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Recipe Costing"
      pageDescription="Calculate batch cost, unit cost, gross profit, and contribution margin."
      activeHref="/recipes/costing"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
