import type { OfflineQueuedSale, PosProductSnapshot, PosSalePayload } from "./types";

const DB_NAME = "ganachly_pos_v1";
const DB_VERSION = 1;
const STORE_PRODUCTS = "products_cache";
const STORE_QUEUE = "offline_queue";

export interface OfflineQueueAdapter {
  getAll(): Promise<OfflineQueuedSale[]>;
  put(entry: OfflineQueuedSale): Promise<void>;
  remove(idempotencyKey: string): Promise<void>;
}

function openPosDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
        db.createObjectStore(STORE_PRODUCTS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: "idempotencyKey" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function createIndexedDBQueueAdapter(): OfflineQueueAdapter {
  return {
    async getAll() {
      const db = await openPosDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_QUEUE, "readonly");
        const req = tx.objectStore(STORE_QUEUE).getAll();
        req.onsuccess = () => resolve((req.result as OfflineQueuedSale[]) ?? []);
        req.onerror = () => reject(req.error);
      });
    },
    async put(entry) {
      const db = await openPosDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_QUEUE, "readwrite");
        tx.objectStore(STORE_QUEUE).put(entry);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },
    async remove(idempotencyKey) {
      const db = await openPosDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_QUEUE, "readwrite");
        tx.objectStore(STORE_QUEUE).delete(idempotencyKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },
  };
}

export async function cachePosProducts(products: PosProductSnapshot[]): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openPosDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PRODUCTS, "readwrite");
    const store = tx.objectStore(STORE_PRODUCTS);
    store.clear();
    for (const p of products) {
      store.put(p);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadCachedPosProducts(): Promise<PosProductSnapshot[]> {
  if (typeof indexedDB === "undefined") return [];
  const db = await openPosDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PRODUCTS, "readonly");
    const req = tx.objectStore(STORE_PRODUCTS).getAll();
    req.onsuccess = () => resolve((req.result as PosProductSnapshot[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Enqueues an offline POS sale keyed by its UUID idempotencyKey.
 * Duplicate enqueues with the same key are ignored without overwriting.
 */
export async function enqueueOfflineSale(
  adapter: OfflineQueueAdapter,
  payload: PosSalePayload
): Promise<OfflineQueuedSale> {
  const existing = await adapter.getAll();
  const found = existing.find((e) => e.idempotencyKey === payload.idempotencyKey);
  if (found) return found;

  const entry: OfflineQueuedSale = {
    idempotencyKey: payload.idempotencyKey,
    payload,
    status: "pending",
    attempts: 0,
    lastError: null,
    queuedAt: new Date().toISOString(),
  };
  await adapter.put(entry);
  return entry;
}

export interface SyncQueueResult {
  synced: number;
  failed: number;
  remaining: number;
}

/**
 * Flushes every queued offline POS sale via sender().
 * Failed items are NEVER silently discarded — they stay persisted with attempts & lastError.
 */
export async function flushOfflineQueue(
  adapter: OfflineQueueAdapter,
  sender: (payload: PosSalePayload) => Promise<{ ok: boolean; error?: string }>
): Promise<SyncQueueResult> {
  const items = await adapter.getAll();
  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const res = await sender(item.payload);
      if (res.ok) {
        await adapter.remove(item.idempotencyKey);
        synced += 1;
      } else {
        failed += 1;
        await adapter.put({
          ...item,
          status: "failed",
          attempts: item.attempts + 1,
          lastError: res.error ?? "Server rejected transaction.",
        });
      }
    } catch (err) {
      failed += 1;
      await adapter.put({
        ...item,
        status: "failed",
        attempts: item.attempts + 1,
        lastError: err instanceof Error ? err.message : "Network unavailable.",
      });
    }
  }

  return { synced, failed, remaining: failed };
}
