import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listEvents,
  getEventDetail,
  listAllEventTransfers,
  listEventSettlements,
} from "./repository";
export { calculateEventProfitability } from "./profitability";
export { NewEventForm } from "./components/NewEventForm";
export { EventDetailClient } from "./components/EventDetailClient";
export { EventInventoryClient } from "./components/EventInventoryClient";
export { EventSettlementClient } from "./components/EventSettlementClient";
export type {
  EventStatus,
  EventRow,
  EventExpenseRow,
  EventTransferRow,
  EventSaleRow,
  EventSettlementRow,
  EventDetailData,
} from "./types";

/**
 * Public entrypoint for the "Events & Stalls" module.
 * Other modules MUST import strictly from "@/modules/events".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["events"]!;
export type { ModuleContract };
