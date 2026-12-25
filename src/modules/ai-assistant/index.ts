import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export { buildAuthorizedBusinessContext } from "./context-builder";
export { callGeminiReadOnlyAssistant } from "./gemini";
export { listRecentAiQueries } from "./repository";
export { aiQuerySchema, type AiQueryInput } from "./schemas";
export { AiAssistantClient } from "./components/AiAssistantClient";
export type {
  AuthorizedBusinessContext,
  AiQueryLogRow,
  AiQueryResponse,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["ai-assistant"]!;
export type { ModuleContract };
