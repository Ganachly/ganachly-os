import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/products";

export default async function ProductsIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Product Details"
      pageDescription="Manage variants, add-ons, recipe links, and product status."
      activeHref="/products"
      recordId={id}
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
