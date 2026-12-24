import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Audit Logs" module.
 * Other modules MUST import strictly from "@/modules/audit-logs".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["audit-logs"]!;
export type { ModuleContract };
