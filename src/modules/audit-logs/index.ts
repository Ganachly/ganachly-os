import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";
export { listAuditLogs } from "./repository";
export { AuditLogsViewer } from "./components/AuditLogsViewer";
export const moduleContract: ModuleContract = MODULE_CONTRACTS["audit-logs"]!;
export type { ModuleContract };
