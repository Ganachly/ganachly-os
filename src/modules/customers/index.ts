import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Customers" module.
 * Other modules MUST import strictly from "@/modules/customers".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["customers"]!;
export type { ModuleContract };
