export interface AuthorizedBusinessContext {
  businessName: string;
  currency: "INR";
  timezone: "Asia/Kolkata";
  dateRangeLabel: string;
  from: string;
  to: string;
  permittedDomains: string[];
  restrictedDomains: string[];
  dataNotes: string[];
  sales?: {
    orderCount: number;
    billedRevenueINR: string;
    collectedPaymentsINR: string;
    cashCollectedINR: string;
    upiCollectedINR: string;
    bankOrCardCollectedINR: string;
    receivablesINR: string;
  };
  inventory?: {
    activeItemsCount: number;
    lowStockItems: { name: string; currentQty: string; reorderLevel: string }[];
    expiringWithin7DaysCount: number;
  };
  finance?: {
    expensesTotalINR: string;
    supplierPayablesINR: string;
    estimatedNetCashflowINR: string;
  };
  recipes?: {
    activeRecipesCount: number;
    sampleCosts: { name: string; batchCostINR: string; yieldQty: string }[];
  };
  events?: {
    settledEventsCount: number;
    latestEvent?: {
      name: string;
      revenueINR: string;
      expensesINR: string;
      netProfitINR: string;
      wastagePercent: string;
    };
  };
}

export interface AiQueryLogRow {
  id: string;
  prompt: string;
  modelUsed: string;
  dateRangeLabel: string;
  dataDomains: string[];
  status: "answered" | "unconfigured" | "error" | "blocked";
  latencyMs: number;
  createdAt: string;
}

export interface AiQueryResponse {
  status: "answered" | "unconfigured" | "error";
  answer?: string;
  message?: string;
  modelUsed: string;
  dateRangeLabel: string;
  permittedDomains: string[];
  restrictedDomains: string[];
  summarySnapshot?: AuthorizedBusinessContext;
  latencyMs: number;
}
