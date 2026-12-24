import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/products";

export default function ProductsCategoriesPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Product Categories"
      pageDescription="Organise brownies, cheesecakes, cakes, beverages, and seasonal items."
      activeHref="/products/categories"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
