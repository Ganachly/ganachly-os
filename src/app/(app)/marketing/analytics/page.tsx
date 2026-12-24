import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/marketing";

export default function MarketingAnalyticsPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Marketing Analytics"
      pageDescription="Measure coupon usage, repeat orders, and return on spend."
      activeHref="/marketing/analytics"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
