import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "POS & Billing" module.
 * Other modules MUST import strictly from "@/modules/pos".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["pos"]!;
export type { ModuleContract };
