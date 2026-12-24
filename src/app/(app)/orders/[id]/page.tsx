import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/orders";

export default async function OrdersIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Order Details"
      pageDescription="View line items, payment status, timeline, and printable invoice."
      activeHref="/orders"
      recordId={id}
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
