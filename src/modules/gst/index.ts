import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listTaxRates,
  getGstSalesRegister,
  getGstPurchaseRegister,
  getGstOverviewData,
} from "./repository";
export {
  computeGstWorkingSummary,
  buildHsnSummary,
  sanitizeCsvCell,
  buildGstCsv,
} from "./calculations";
export { TaxRatesClient } from "./components/TaxRatesClient";
export { ItcEligibilityClient } from "./components/ItcEligibilityClient";
export type {
  TaxRateRow,
  GstSalesLineRow,
  GstPurchaseLineRow,
  GstHsnSummaryRow,
  GstWorkingSummary,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["gst"]!;
export type { ModuleContract };
