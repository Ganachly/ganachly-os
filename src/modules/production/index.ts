import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Production" module.
 * Other modules MUST import strictly from "@/modules/production".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["production"]!;
export type { ModuleContract };
