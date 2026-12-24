import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "AI Assistant" module.
 * Other modules MUST import strictly from "@/modules/ai-assistant".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["ai-assistant"]!;
export type { ModuleContract };
