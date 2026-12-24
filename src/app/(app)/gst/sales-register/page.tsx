import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/gst";

export default function GstSalesRegisterPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="GST Sales Register"
      pageDescription="Invoice-wise outward supply register with CGST, SGST, and IGST."
      activeHref="/gst/sales-register"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
