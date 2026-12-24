import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Settings" module.
 * Other modules MUST import strictly from "@/modules/settings".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["settings"]!;
export type { ModuleContract };
