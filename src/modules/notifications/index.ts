import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Notifications" module.
 * Other modules MUST import strictly from "@/modules/notifications".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["notifications"]!;
export type { ModuleContract };
