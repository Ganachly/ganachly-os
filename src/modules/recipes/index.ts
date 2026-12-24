import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listRecipes,
  getRecipeDetail,
  listAllRecipeVersions,
} from "./repository";
export { calculateRecipeCosting } from "./costing";
export { RecipeEditorForm } from "./components/RecipeEditorForm";
export { RecipeDetailClient } from "./components/RecipeDetailClient";
export type {
  RecipeSummaryRow,
  RecipeIngredientLine,
  RecipeVersionRow,
  RecipeCostSnapshotRow,
  RecipeCostOverrideRow,
  RecipeDetailData,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["recipes"]!;
export type { ModuleContract };
