import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/gst";

export default function GstPurchaseRegisterPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="GST Purchase Register"
      pageDescription="Inward supply register linked to supplier tax invoices."
      activeHref="/gst/purchase-register"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
