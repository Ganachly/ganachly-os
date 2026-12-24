import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Orders" module.
 * Other modules MUST import strictly from "@/modules/orders".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["orders"]!;
export type { ModuleContract };
