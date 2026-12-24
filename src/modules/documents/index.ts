import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Documents" module.
 * Other modules MUST import strictly from "@/modules/documents".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["documents"]!;
export type { ModuleContract };
