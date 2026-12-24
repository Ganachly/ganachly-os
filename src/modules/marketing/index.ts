import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Marketing" module.
 * Other modules MUST import strictly from "@/modules/marketing".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["marketing"]!;
export type { ModuleContract };
