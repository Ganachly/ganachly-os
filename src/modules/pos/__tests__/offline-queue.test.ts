import { describe, expect, it, vi } from "vitest";
import {
  enqueueOfflineSale,
  flushOfflineQueue,
  type OfflineQueueAdapter,
} from "../offline-db";
import type { OfflineQueuedSale, PosSalePayload } from "../types";

function createMemoryAdapter(): OfflineQueueAdapter {
  const store = new Map<string, OfflineQueuedSale>();
  return {
    async getAll() {
      return Array.from(store.values());
    },
    async put(entry) {
      store.set(entry.idempotencyKey, entry);
    },
    async remove(key) {
      store.delete(key);
    },
  };
}

function samplePayload(key: string): PosSalePayload {
  return {
    idempotencyKey: key,
    discountAmount: "0",
    items: [{ productId: "11111111-1111-4111-8111-111111111111", quantity: 1 }],
    payments: [{ paymentMethod: "cash", amount: "150.00" }],
    createdAtISO: "2026-12-24T10:00:00Z",
  };
}

describe("POS offline transaction queue", () => {
  it("deduplicates repeated enqueues with the same idempotencyKey", async () => {
    const adapter = createMemoryAdapter();
    await enqueueOfflineSale(adapter, samplePayload("key-1"));
    await enqueueOfflineSale(adapter, samplePayload("key-1"));
    const all = await adapter.getAll();
    expect(all).toHaveLength(1);
    expect(all[0]?.status).toBe("pending");
  });

  it("retains failed sales with attempts & error message and clears succeeded ones", async () => {
    const adapter = createMemoryAdapter();
    await enqueueOfflineSale(adapter, samplePayload("key-ok"));
    await enqueueOfflineSale(adapter, samplePayload("key-fail"));

    const sender = vi.fn(async (p: PosSalePayload) => {
      if (p.idempotencyKey === "key-ok") return { ok: true };
      return { ok: false, error: "Temporary timeout" };
    });

    const result = await flushOfflineQueue(adapter, sender);
    expect(result).toEqual({ synced: 1, failed: 1, remaining: 1 });

    const remaining = await adapter.getAll();
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.idempotencyKey).toBe("key-fail");
    expect(remaining[0]?.status).toBe("failed");
    expect(remaining[0]?.attempts).toBe(1);
    expect(remaining[0]?.lastError).toBe("Temporary timeout");
  });

  it("keeps sales safe if sender throws a network exception and recovers on retry", async () => {
    const adapter = createMemoryAdapter();
    await enqueueOfflineSale(adapter, samplePayload("key-retry"));

    const failRes = await flushOfflineQueue(adapter, async () => {
      throw new Error("Offline");
    });
    expect(failRes.failed).toBe(1);
    expect((await adapter.getAll())[0]?.attempts).toBe(1);

    const okRes = await flushOfflineQueue(adapter, async () => ({ ok: true }));
    expect(okRes).toEqual({ synced: 1, failed: 0, remaining: 0 });
    expect(await adapter.getAll()).toHaveLength(0);
  });
});
