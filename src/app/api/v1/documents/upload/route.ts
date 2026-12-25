import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";
import { AppError, toSafeClientError } from "@/lib/errors";
import {
  PRIVATE_DOCUMENT_BUCKET,
  VALID_DOCUMENT_CATEGORIES,
  buildSafeStoragePath,
  validateDocumentUpload,
  type DocumentCategory,
} from "@/modules/documents";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requirePermission("documents.upload");
    const rl = checkRateLimit(`doc_upload:${ctx.userId}`, {
      limit: 30,
      windowMs: 5 * 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "RATE_LIMITED",
            message: "Too many document uploads. Please retry shortly.",
            requestId,
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.retryAfterSeconds),
            "x-request-id": requestId,
          },
        }
      );
    }
    const formData = await request.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") ?? "").trim();
    const rawCategory = String(formData.get("category") ?? "other").trim() as DocumentCategory;
    const description = String(formData.get("description") ?? "").trim().slice(0, 400);
    const expiryDateRaw = String(formData.get("expiryDate") ?? "").trim();
    const isRestrictedRaw = String(formData.get("isRestricted") ?? "false").toLowerCase() === "true";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "No file provided.", requestId } },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }
    if (!title || title.length > 160) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Document title is required (max 160 chars).", requestId } },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const category: DocumentCategory = VALID_DOCUMENT_CATEGORIES.has(rawCategory)
      ? rawCategory
      : "other";
    const validation = validateDocumentUpload({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    });
    if (!validation.valid) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: validation.error ?? "Invalid file.", requestId } },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const storagePath = buildSafeStoragePath(
      ctx.businessId,
      category,
      file.name,
      crypto.randomUUID()
    );
    const buffer = Buffer.from(await file.arrayBuffer());
    const admin = createAdminSupabaseClient();
    const uploadRes = await admin.storage
      .from(PRIVATE_DOCUMENT_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadRes.error) {
      return NextResponse.json(
        { ok: false, error: { code: "STORAGE_ERROR", message: "Could not upload document to private vault.", requestId } },
        { status: 500, headers: { "x-request-id": requestId } }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("documents")
      .insert({
        business_id: ctx.businessId,
        document_category: category,
        title,
        description,
        storage_bucket: PRIVATE_DOCUMENT_BUCKET,
        storage_path: storagePath,
        file_name: file.name.slice(0, 180),
        mime_type: file.type,
        file_size_bytes: file.size,
        is_restricted: category === "employee" || isRestrictedRaw,
        expiry_date: expiryDateRaw || null,
        uploaded_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      await admin.storage.from(PRIVATE_DOCUMENT_BUCKET).remove([storagePath]);
      return NextResponse.json(
        { ok: false, error: { code: "DATABASE_ERROR", message: error?.message ?? "Could not save document metadata.", requestId } },
        { status: 500, headers: { "x-request-id": requestId } }
      );
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "documents",
      action: "upload_document",
      entityType: "document",
      entityId: data.id,
      afterData: { category, title, sizeBytes: file.size },
    });

    return NextResponse.json(
      { ok: true, data: { id: data.id }, requestId },
      { status: 201, headers: { "x-request-id": requestId } }
    );
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { ok: false, error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}
