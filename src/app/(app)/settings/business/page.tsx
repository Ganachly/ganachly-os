import { ModuleWorkspaceScaffold } from "@/components/shared/ModuleWorkspaceScaffold";
import { moduleContract } from "@/modules/settings";

export default function SettingsBusinessPage() {
  return (
    <ModuleWorkspaceScaffold
      moduleId={moduleContract.id}
      pageTitle="Business Settings"
      pageDescription="Name, logo, address, FSSAI, GSTIN, and invoice numbering."
      activeHref="/settings/business"
      plannedCapabilities={moduleContract.capabilities}
      dataRules={moduleContract.dataRules}
    />
  );
}
