import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/marketing";

export default function MarketingCouponsPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Coupons"
      pageDescription="Manage discount codes, validity, and redemption limits."
      activeHref="/marketing/coupons"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
