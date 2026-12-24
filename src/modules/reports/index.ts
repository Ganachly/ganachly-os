import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Reports & Analytics" module.
 * Other modules MUST import strictly from "@/modules/reports".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["reports"]!;
export type { ModuleContract };
