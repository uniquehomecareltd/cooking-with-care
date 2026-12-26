import Link from "next/link";
import { RecipeImage } from "@/components/RecipeImage";
import { StaffShell } from "@/components/StaffShell";
import { getRecipe } from "@/lib/queries";

export const dynamic = "force-dynamic";

const FAME = [
  {
    id: "fruit-crumble",
    cook: "Andrew",
    story:
      "Andrew's Simple Fruit Crumble is a Cooking with Care favourite. The golden topping and warm fruit are familiar, comforting and easy to soften with custard when needed.",
  },
  {
    id: "chicken-tomato-pepper",
    cook: "Andrew",
    story:
      "Chicken in Tomato & Red Pepper Sauce brings colour to the plate and a rich homemade sauce that clients have enjoyed in the care kitchen.",
  },
  {
    id: "chocolate-sponge",
    cook: "Andrew",
    story:
      "Homemade Chocolate Sponge Cake is a proud team bake. A small slice with a drink can turn a quiet afternoon into a shared treat.",
  },
  {
    id: "christmas-roast-dinner",
    cook: "Cooking with Care team",
    story:
      "The Christmas Dinner shows what the team can put on the table: turkey, vegetables, mash and cauliflower cheese, served as a familiar celebration meal.",
  },
] as const;

export default async function HallOfFamePage() {
  const dishes = await Promise.all(
    FAME.map(async (item) => ({ ...item, recipe: await getRecipe(item.id) })),
  );

  return (
    <StaffShell>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Unique Homecare team</p>
      <h1 className="mt-1 text-3xl">Carer Kitchen Hall of Fame</h1>
      <p className="mt-2 max-w-3xl text-[var(--muted)]">
        Real Cooking with Care dishes and photos from the Unique Homecare team. These are meals
        clients have genuinely enjoyed, shared so carers can feel proud of the kitchen work they do.
      </p>

      <div className="mt-5 grid gap-5">
        {dishes.map((dish) =>
          dish.recipe ? (
            <article key={dish.id} className="card overflow-hidden md:grid md:grid-cols-[0.9fr_1.1fr]">
              <div className="h-56 md:h-full md:min-h-72">
                <RecipeImage
                  src={dish.recipe.imagePath}
                  alt={dish.recipe.title}
                  category={dish.recipe.category}
                />
              </div>
              <div className="p-5">
                <p className="chip">{dish.cook}</p>
                <h2 className="mt-2 text-2xl">{dish.recipe.title}</h2>
                <p className="mt-2 leading-relaxed">{dish.story}</p>
                {dish.recipe.imageCredit && (
                  <p className="mt-2 text-sm text-[var(--muted)]">Photo: {dish.recipe.imageCredit}</p>
                )}
                <Link href={`/recipes/${dish.recipe.id}`} className="btn btn-primary mt-4">
                  Open the recipe
                </Link>
              </div>
            </article>
          ) : null,
        )}
      </div>
    </StaffShell>
  );
}
