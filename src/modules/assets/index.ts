import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Assets & Equipment" module.
 * Other modules MUST import strictly from "@/modules/assets".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["assets"]!;
export type { ModuleContract };
