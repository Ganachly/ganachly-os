import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

/**
 * Public entrypoint for the "GST" module.
 * Other modules MUST import strictly from "@/modules/gst".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["gst"]!;
export type { ModuleContract };
