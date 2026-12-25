import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export { listDocuments } from "./repository";
export {
  PRIVATE_DOCUMENT_BUCKET,
  MAX_DOCUMENT_BYTES,
  ALLOWED_DOCUMENT_MIME_TYPES,
  VALID_DOCUMENT_CATEGORIES,
  validateDocumentUpload,
  sanitizeFileName,
  buildSafeStoragePath,
} from "./validation";
export { DocumentsClient } from "./components/DocumentsClient";
export { DOCUMENT_CATEGORIES } from "./types";
export type { DocumentCategory, DocumentRow } from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["documents"]!;
export type { ModuleContract };
