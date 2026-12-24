import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { getRecipeDetail, RecipeDetailClient } from "@/modules/recipes";

export const dynamic = "force-dynamic";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "recipes.view")) {
    return <AccessDeniedCard permission="recipes.view" />;
  }
  const recipe = await getRecipeDetail(ctx.businessId, id);

  if (!recipe) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/recipes" className="text-xs font-medium text-[#C58B55] hover:underline">
          ← Back to Recipes
        </Link>
        <div className="mt-1 flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">{recipe.name}</h1>
          <span className="font-mono text-sm text-[#4A281C]/60">{recipe.code}</span>
        </div>
        {recipe.description && (
          <p className="text-sm text-[#4A281C]/70">{recipe.description}</p>
        )}
      </div>

      <RecipeDetailClient
        recipe={recipe}
        canManage={ctx.permissions.includes("recipes.manage")}
        canOverrideCost={ctx.permissions.includes("recipes.cost_override")}
      />
    </div>
  );
}
