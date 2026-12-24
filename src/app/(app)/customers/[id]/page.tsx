import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/customers";

export default async function CustomersIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Customer Profile"
      pageDescription="View spending history, addresses, preferences, and notes."
      activeHref="/customers"
      recordId={id}
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
