import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { DocumentCategory, DocumentRow } from "./types";

export async function listDocuments(
  businessId: string,
  category?: string
): Promise<DocumentRow[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("documents")
    .select(
      "id, document_category, title, description, file_name, mime_type, file_size_bytes, is_restricted, expiry_date, created_at"
    )
    .eq("business_id", businessId)
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .limit(150);

  if (category && category !== "all") {
    query = query.eq("document_category", category);
  }

  const { data } = await query;

  return (data ?? []).map((d) => ({
    id: d.id,
    documentCategory: d.document_category as DocumentCategory,
    title: d.title,
    description: d.description,
    fileName: d.file_name,
    mimeType: d.mime_type,
    fileSizeBytes: Number(d.file_size_bytes),
    isRestricted: d.is_restricted,
    expiryDate: d.expiry_date,
    createdAt: d.created_at,
  }));
}
