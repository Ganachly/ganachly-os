import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/gst";

export default function GstInputTaxCreditPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Input Tax Credit (ITC)"
      pageDescription="Track eligible vs ineligible ITC separately from invoice entry."
      activeHref="/gst/input-tax-credit"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
