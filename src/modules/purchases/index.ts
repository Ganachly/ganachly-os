import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Purchases" module.
 * Other modules MUST import strictly from "@/modules/purchases".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["purchases"]!;
export type { ModuleContract };
