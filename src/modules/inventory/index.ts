import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Inventory" module.
 * Other modules MUST import strictly from "@/modules/inventory".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["inventory"]!;
export type { ModuleContract };
