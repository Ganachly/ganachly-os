import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/production";

export default function ProductionTasksPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Kitchen Tasks"
      pageDescription="Assign preparation, baking, cooling, and packing tasks to staff."
      activeHref="/production/tasks"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
