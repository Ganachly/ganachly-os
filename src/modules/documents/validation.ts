import type { DocumentCategory } from "./types";

export const PRIVATE_DOCUMENT_BUCKET = "ganachly-private-docs";
export const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_DOCUMENT_MIME_TYPES = new Set<string>([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
]);

export const VALID_DOCUMENT_CATEGORIES = new Set<DocumentCategory>([
  "sales_invoice",
  "purchase_invoice",
  "gst",
  "supplier",
  "fssai",
  "business_registration",
  "equipment_warranty",
  "employee",
  "event",
  "other",
]);

export interface DocumentUploadValidationInput {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface DocumentUploadValidationResult {
  valid: boolean;
  error?: string;
}

export function validateDocumentUpload(
  input: DocumentUploadValidationInput
): DocumentUploadValidationResult {
  if (!input.fileName || input.fileName.trim().length === 0) {
    return { valid: false, error: "File name is required." };
  }
  if (input.sizeBytes <= 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }
  if (input.sizeBytes > MAX_DOCUMENT_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 15 MB upload limit.",
    };
  }
  const normalizedMime = input.mimeType.trim().toLowerCase();
  if (!ALLOWED_DOCUMENT_MIME_TYPES.has(normalizedMime)) {
    return {
      valid: false,
      error: "Unsupported file type. Allowed: PDF, JPG, PNG, WebP, CSV, XLSX, XLS.",
    };
  }
  return { valid: true };
}

export function sanitizeFileName(raw: string): string {
  const base = raw.split(/[\\/]/).pop() ?? "document";
  const cleaned = base
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return cleaned || "document";
}

export function buildSafeStoragePath(
  businessId: string,
  category: DocumentCategory,
  fileName: string,
  uniqueId: string
): string {
  const safeName = sanitizeFileName(fileName);
  return `${businessId}/${category}/${uniqueId}-${safeName}`;
}
