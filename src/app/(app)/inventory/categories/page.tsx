import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/inventory";

export default function InventoryCategoriesPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Inventory Categories"
      pageDescription="Organise dairy, chocolate, flour, fruit, packaging, and consumables."
      activeHref="/inventory/categories"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
