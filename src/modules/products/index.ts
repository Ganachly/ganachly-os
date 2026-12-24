import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";
export {
  listProducts,
  listProductCategories,
  getProductDetail,
} from "./repository";
export { ProductsCatalog } from "./components/ProductsCatalog";
export { CategoriesManager } from "./components/CategoriesManager";
export { ProductDetailClient } from "./components/ProductDetailClient";
export { PricingTable } from "./components/PricingTable";
export type { ProductRow, ProductCategoryRow, ProductDetailData } from "./types";
export const moduleContract: ModuleContract = MODULE_CONTRACTS["products"]!;
export type { ModuleContract };
