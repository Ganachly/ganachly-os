import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/production";

export default function ProductionPlanningPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Production Planning"
      pageDescription="Plan daily baking runs from confirmed orders and stock targets."
      activeHref="/production/planning"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
