import { describe, expect, it } from "vitest";
import {
  MAX_DOCUMENT_BYTES,
  buildSafeStoragePath,
  sanitizeFileName,
  validateDocumentUpload,
} from "../validation";

describe("documents validation", () => {
  it("accepts valid PDF within size limit", () => {
    const res = validateDocumentUpload({
      fileName: "FSSAI-2026.pdf",
      mimeType: "application/pdf",
      sizeBytes: 2048,
    });
    expect(res.valid).toBe(true);
  });

  it("rejects executable MIME types and oversized files", () => {
    expect(
      validateDocumentUpload({
        fileName: "virus.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: 1000,
      }).valid
    ).toBe(false);

    expect(
      validateDocumentUpload({
        fileName: "huge.pdf",
        mimeType: "application/pdf",
        sizeBytes: MAX_DOCUMENT_BYTES + 1,
      }).valid
    ).toBe(false);
  });

  it("strips path traversal segments and builds tenant-scoped storage paths", () => {
    expect(sanitizeFileName("../../etc/passwd")).toBe("passwd");
    const path = buildSafeStoragePath("biz-123", "fssai", "../My License (1).pdf", "uuid-1");
    expect(path).toBe("biz-123/fssai/uuid-1-My-License-1-.pdf");
  });
});
