import { ModuleNotFound } from "@/components/shared/EmptyState";

export default function RecipesNotFound() {
  return <ModuleNotFound moduleName="Recipes" backHref="/recipes" />;
}
