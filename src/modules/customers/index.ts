import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";
export {
  listCustomers,
  getCustomerDetail,
  listLoyaltyTransactions,
  listCustomerFeedback,
} from "./repository";
export { CustomersDirectory } from "./components/CustomersDirectory";
export { CustomerDetailClient } from "./components/CustomerDetailClient";
export { LoyaltyManager, FeedbackManager } from "./components/LoyaltyAndFeedback";
export type { CustomerRow } from "./types";
export const moduleContract: ModuleContract = MODULE_CONTRACTS["customers"]!;
export type { ModuleContract };
