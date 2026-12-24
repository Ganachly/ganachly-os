import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/recipes";

export default async function RecipesIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Recipe Details"
      pageDescription="Inspect steps, baking parameters, ingredients, and scaling."
      activeHref="/recipes"
      recordId={id}
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
