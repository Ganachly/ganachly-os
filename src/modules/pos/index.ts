import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";
export { getOpenShift, listPosShifts, listPosTransactions } from "./repository";
export { PosTerminal } from "./components/PosTerminal";
export { ShiftsManager } from "./components/ShiftsManager";
export { posSaleSchema } from "./schemas";
export type { PosShiftRow, PosProductSnapshot } from "./types";
export const moduleContract: ModuleContract = MODULE_CONTRACTS["pos"]!;
export type { ModuleContract };
