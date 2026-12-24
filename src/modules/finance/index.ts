import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Finance" module.
 * Other modules MUST import strictly from "@/modules/finance".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["finance"]!;
export type { ModuleContract };
