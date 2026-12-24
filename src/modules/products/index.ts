import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Products" module.
 * Other modules MUST import strictly from "@/modules/products".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["products"]!;
export type { ModuleContract };
