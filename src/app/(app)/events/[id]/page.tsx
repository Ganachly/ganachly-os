import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/events";

export default async function EventsIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Event Details"
      pageDescription="Track event stock, expenses, sales, and notes."
      activeHref="/events"
      recordId={id}
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
