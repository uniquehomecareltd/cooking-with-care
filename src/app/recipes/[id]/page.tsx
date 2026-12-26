import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeAdaptations } from "@/components/RecipeAdaptations";
import { RecipeImage } from "@/components/RecipeImage";
import { StaffShell } from "@/components/StaffShell";
import { IDDSI_FLUID, IDDSI_FOOD } from "@/lib/constants";
import { getRecipe } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) notFound();
  return (
    <StaffShell>
      <div className="overflow-hidden rounded-[1.3rem]">
        <div className="h-56 sm:h-72">
          <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="chip">{recipe.category}</p>
          <h1 className="mt-2 text-3xl">{recipe.title}</h1>
          {recipe.imageCredit && (
            <p className="mt-1 text-sm text-[var(--muted)]">Photo: {recipe.imageCredit}</p>
          )}
        </div>
        <Link href={`/recipes/${recipe.id}/edit`} className="btn btn-secondary">
          Edit recipe
        </Link>
      </div>
      <p className="mt-3 max-w-3xl leading-relaxed">{recipe.summary}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Prep {recipe.prepMinutes} min · Cook {recipe.cookMinutes} min · Serves {recipe.servings}
        {recipe.iddsiFood != null ? ` · ${IDDSI_FOOD[recipe.iddsiFood]}` : ""}
        {recipe.iddsiFluid != null ? ` · ${IDDSI_FLUID[recipe.iddsiFluid]}` : ""}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {recipe.allergens.map((allergen) => (
          <span key={allergen} className="chip chip-warn">
            {allergen}
          </span>
        ))}
        {recipe.dietTags.map((tag) => (
          <span key={tag} className="chip">
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-xl">Ingredients</h2>
          <ul className="mt-3 space-y-2">
            {recipe.ingredients.map((ingredient) => (
              <li key={`${ingredient.name}-${ingredient.quantity}`}>
                <strong>{ingredient.quantity}</strong> {ingredient.name}
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="text-xl">Method</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            {recipe.method.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
      <RecipeAdaptations recipe={recipe} />
      <p className="mt-4 text-sm text-[var(--muted)]">
        Always check labels, the care plan, and any SALT advice before cooking or serving.
      </p>
    </StaffShell>
  );
}
