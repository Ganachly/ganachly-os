import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Dashboard" module.
 * Other modules MUST import strictly from "@/modules/dashboard".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["dashboard"]!;
export type { ModuleContract };
