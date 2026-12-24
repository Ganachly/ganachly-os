import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "Events & Stalls" module.
 * Other modules MUST import strictly from "@/modules/events".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["events"]!;
export type { ModuleContract };
