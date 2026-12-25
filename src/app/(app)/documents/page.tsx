import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { DocumentsClient, listDocuments } from "@/modules/documents";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "documents.view")) {
    return <AccessDeniedCard permission="documents.view" />;
  }

  const documents = await listDocuments(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Document Centre</h1>
        <p className="text-sm text-[#4A281C]/70">
          Private encrypted vault (<code>ganachly-private-docs</code>). Files open via short-lived 120-second signed URLs — never public links.
        </p>
      </div>
      <DocumentsClient
        documents={documents}
        canUpload={userHasPermission(ctx, "documents.upload")}
        canDelete={userHasPermission(ctx, "documents.delete")}
      />
    </div>
  );
}
