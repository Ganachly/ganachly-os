import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Employees" module.
 * Other modules MUST import strictly from "@/modules/employees".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["employees"]!;
export type { ModuleContract };
