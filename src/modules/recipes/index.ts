import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Recipes" module.
 * Other modules MUST import strictly from "@/modules/recipes".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["recipes"]!;
export type { ModuleContract };
