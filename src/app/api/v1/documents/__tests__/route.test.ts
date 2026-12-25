// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const requirePermissionMock = vi.fn();
vi.mock("@/lib/auth/session", () => ({
  requirePermission: (...args: unknown[]) => requirePermissionMock(...args),
}));

const recordAuditLogMock = vi.fn().mockResolvedValue(undefined);
vi.mock("@/lib/audit", () => ({
  recordAuditLog: (...args: unknown[]) => recordAuditLogMock(...args),
}));

const storageUploadMock = vi.fn().mockResolvedValue({ error: null });
const storageRemoveMock = vi.fn().mockResolvedValue({ error: null });
const createSignedUrlMock = vi.fn().mockResolvedValue({
  data: { signedUrl: "https://example.supabase.co/signed/doc.pdf" },
  error: null,
});

vi.mock("@/lib/supabase/admin", () => ({
  createAdminSupabaseClient: () => ({
    storage: {
      from: () => ({
        upload: storageUploadMock,
        remove: storageRemoveMock,
        createSignedUrl: createSignedUrlMock,
      }),
    },
  }),
}));

const docSelectMaybeSingleMock = vi.fn();
const docInsertSingleMock = vi.fn().mockResolvedValue({
  data: { id: "doc-1" },
  error: null,
});

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    from: () => ({
      insert: () => ({ select: () => ({ single: docInsertSingleMock }) }),
      select: () => ({
        eq: () => ({
          eq: () => ({ maybeSingle: docSelectMaybeSingleMock }),
        }),
      }),
    }),
  }),
}));

import { POST as uploadPost } from "../upload/route";
import { GET as signedUrlGet } from "../[id]/signed-url/route";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { resetRateLimitStore } from "@/lib/rate-limit";

function buildUploadReq(file: File, title = "FSSAI License") {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("title", title);
  fd.append("category", "fssai");
  return new Request("http://localhost/api/v1/documents/upload", {
    method: "POST",
    body: fd,
  });
}

describe("Private documents API routes", () => {
  beforeEach(() => {
    resetRateLimitStore();
    vi.clearAllMocks();
  });

  it("upload returns 401 when unauthenticated", async () => {
    requirePermissionMock.mockRejectedValueOnce(new UnauthorizedError("Sign in"));
    const file = new File(["%PDF"], "a.pdf", { type: "application/pdf" });
    const res = await uploadPost(buildUploadReq(file));
    expect(res.status).toBe(401);
  });

  it("upload returns 403 when missing documents.upload permission", async () => {
    requirePermissionMock.mockRejectedValueOnce(new ForbiddenError("Forbidden"));
    const file = new File(["%PDF"], "a.pdf", { type: "application/pdf" });
    const res = await uploadPost(buildUploadReq(file));
    expect(res.status).toBe(403);
  });

  it("upload rejects unsupported MIME type (.exe)", async () => {
    requirePermissionMock.mockResolvedValueOnce({
      userId: "u-1",
      businessId: "biz-1",
      email: "owner@test.local",
    });
    const file = new File(["MZ"], "bad.exe", { type: "application/x-msdownload" });
    const res = await uploadPost(buildUploadReq(file));
    expect(res.status).toBe(400);
  });

  it("upload accepts valid PDF, writes metadata and records audit log", async () => {
    requirePermissionMock.mockResolvedValueOnce({
      userId: "u-1",
      businessId: "biz-1",
      email: "owner@test.local",
    });
    const file = new File(["%PDF-1.7"], "fssai.pdf", { type: "application/pdf" });
    const res = await uploadPost(buildUploadReq(file));
    expect(res.status).toBe(201);
    expect(storageUploadMock).toHaveBeenCalledTimes(1);
    expect(recordAuditLogMock).toHaveBeenCalledTimes(1);
  });

  it("upload enforces 429 rate limit after 30 uploads in window", async () => {
    for (let i = 0; i < 30; i++) {
      requirePermissionMock.mockResolvedValueOnce({
        userId: "u-rl",
        businessId: "biz-1",
        email: "owner@test.local",
      });
      const file = new File(["%PDF"], `f-${i}.pdf`, { type: "application/pdf" });
      const res = await uploadPost(buildUploadReq(file));
      expect(res.status).toBe(201);
    }
    requirePermissionMock.mockResolvedValueOnce({
      userId: "u-rl",
      businessId: "biz-1",
      email: "owner@test.local",
    });
    const res = await uploadPost(
      buildUploadReq(new File(["%PDF"], "extra.pdf", { type: "application/pdf" }))
    );
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBeTruthy();
  });

  it("signed-url returns 401 unauthenticated, 404 when RLS blocks row, and 200 with 120s URL", async () => {
    requirePermissionMock.mockRejectedValueOnce(new UnauthorizedError("Sign in"));
    const unauth = await signedUrlGet(
      new Request("http://localhost/api/v1/documents/doc-1/signed-url"),
      { params: Promise.resolve({ id: "doc-1" }) }
    );
    expect(unauth.status).toBe(401);

    requirePermissionMock.mockResolvedValueOnce({
      userId: "u-2",
      businessId: "biz-1",
      email: "staff@test.local",
    });
    docSelectMaybeSingleMock.mockResolvedValueOnce({ data: null });
    const hidden = await signedUrlGet(
      new Request("http://localhost/api/v1/documents/doc-emp/signed-url"),
      { params: Promise.resolve({ id: "doc-emp" }) }
    );
    expect(hidden.status).toBe(404);

    requirePermissionMock.mockResolvedValueOnce({
      userId: "u-1",
      businessId: "biz-1",
      email: "owner@test.local",
    });
    docSelectMaybeSingleMock.mockResolvedValueOnce({
      data: {
        id: "doc-1",
        storage_bucket: "ganachly-private-docs",
        storage_path: "biz-1/fssai/uuid-fssai.pdf",
        file_name: "fssai.pdf",
        archived_at: null,
      },
    });
    const okRes = await signedUrlGet(
      new Request("http://localhost/api/v1/documents/doc-1/signed-url"),
      { params: Promise.resolve({ id: "doc-1" }) }
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("Cache-Control")).toBe("no-store");
    const body = (await okRes.json()) as { expiresInSeconds: number; signedUrl: string };
    expect(body.expiresInSeconds).toBe(120);
    expect(body.signedUrl).toContain("https://example.supabase.co/signed/doc.pdf");
  });
});
