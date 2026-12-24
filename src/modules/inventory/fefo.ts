import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";

export interface FefoBatchCandidate {
  id: string;
  batchNumber: string;
  expiryDate: string | null;
  createdAt: string;
  remainingQty: string | number;
  unitCost: string | number;
}

export interface FefoAllocationLine {
  batchId: string;
  batchNumber: string;
  expiryDate: string | null;
  allocatedQty: string;
  unitCost: string;
  lineCost: string;
}

export interface FefoAllocationResult {
  requestedQty: string;
  allocatedQty: string;
  shortfallQty: string;
  totalCost: string;
  weightedUnitCost: string;
  allocations: FefoAllocationLine[];
  isFullyAllocated: boolean;
}

/**
 * Pure FEFO (First Expiry, First Out) allocator using decimal.js.
 * Mirrors public.rpc_post_stock_movement ordering:
 *   expiry_date ASC NULLS LAST, created_at ASC
 */
export function allocateFefoBatches(
  batches: readonly FefoBatchCandidate[],
  requestedQtyInput: string | number
): FefoAllocationResult {
  const requested = roundQty(requestedQtyInput);
  if (requested.lessThanOrEqualTo(0)) {
    throw new Error("Requested quantity must be greater than zero.");
  }

  const sorted = [...batches]
    .filter((b) => toDecimal(b.remainingQty).greaterThan(0))
    .sort((a, b) => {
      if (a.expiryDate && b.expiryDate) {
        const cmp = a.expiryDate.localeCompare(b.expiryDate);
        if (cmp !== 0) return cmp;
      } else if (a.expiryDate && !b.expiryDate) {
        return -1;
      } else if (!a.expiryDate && b.expiryDate) {
        return 1;
      }
      return a.createdAt.localeCompare(b.createdAt);
    });

  let remaining = requested;
  let totalCost = toDecimal(0);
  const allocations: FefoAllocationLine[] = [];

  for (const batch of sorted) {
    if (remaining.lessThanOrEqualTo(0)) break;

    const batchAvail = roundQty(batch.remainingQty);
    const take = remaining.lessThan(batchAvail) ? remaining : batchAvail;
    const unitCost = roundQty(batch.unitCost);
    const lineCost = roundMoney(take.times(unitCost));

    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate,
      allocatedQty: take.toFixed(4),
      unitCost: unitCost.toFixed(4),
      lineCost: lineCost.toFixed(2),
    });

    totalCost = totalCost.plus(lineCost);
    remaining = roundQty(remaining.minus(take));
  }

  const allocated = roundQty(requested.minus(remaining));
  const weightedUnitCost = allocated.greaterThan(0)
    ? roundQty(totalCost.dividedBy(allocated))
    : toDecimal(0);

  return {
    requestedQty: requested.toFixed(4),
    allocatedQty: allocated.toFixed(4),
    shortfallQty: remaining.toFixed(4),
    totalCost: roundMoney(totalCost).toFixed(2),
    weightedUnitCost: weightedUnitCost.toFixed(4),
    allocations,
    isFullyAllocated: remaining.isZero(),
  };
}

export function computeDaysToExpiry(
  expiryDate: string | null,
  referenceDateIso?: string
): number | null {
  if (!expiryDate) return null;
  const refStr =
    referenceDateIso ??
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

  const expMs = Date.parse(`${expiryDate}T00:00:00Z`);
  const refMs = Date.parse(`${refStr}T00:00:00Z`);
  if (Number.isNaN(expMs) || Number.isNaN(refMs)) return null;
  return Math.round((expMs - refMs) / 86_400_000);
}

export function computeWeightedAverageCost(
  currentQty: string | number,
  currentAvgCost: string | number,
  receivedQty: string | number,
  receivedUnitCost: string | number
): string {
  const cQty = roundQty(currentQty);
  const cAvg = toDecimal(currentAvgCost);
  const rQty = roundQty(receivedQty);
  const rCost = toDecimal(receivedUnitCost);
  const newQty = cQty.plus(rQty);
  if (cQty.lessThanOrEqualTo(0) || newQty.lessThanOrEqualTo(0)) {
    return roundQty(rCost).toFixed(4);
  }
  return roundQty(
    cQty.times(cAvg).plus(rQty.times(rCost)).dividedBy(newQty)
  ).toFixed(4);
}
