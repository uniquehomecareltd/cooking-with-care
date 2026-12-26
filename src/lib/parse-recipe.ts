import {
  RECIPE_CATEGORIES,
  UK_ALLERGENS,
  type Ingredient,
  type RecipeCategory,
  type UkAllergen,
} from "./types";

export function parseRecipe(body: Record<string, unknown>) {
  const title = String(body.title ?? "").trim();
  const category = String(body.category ?? "") as RecipeCategory;
  if (!title) return { error: "Please give the recipe a name." };
  if (!RECIPE_CATEGORIES.includes(category)) return { error: "Please choose a category." };
  const allergens = Array.isArray(body.allergens)
    ? (body.allergens.filter((item) => UK_ALLERGENS.includes(item as UkAllergen)) as UkAllergen[])
    : [];
  const ingredients = Array.isArray(body.ingredients) ? (body.ingredients as Ingredient[]) : [];
  const method = Array.isArray(body.method)
    ? body.method.map((step) => String(step).trim()).filter(Boolean)
    : String(body.method ?? "")
        .split("\n")
        .map((step) => step.trim())
        .filter(Boolean);
  return {
    id: String(body.id ?? ""),
    title,
    category,
    summary: String(body.summary ?? "").trim(),
    prepMinutes: Number(body.prepMinutes ?? 0) || 0,
    cookMinutes: Number(body.cookMinutes ?? 0) || 0,
    servings: Number(body.servings ?? 1) || 1,
    ingredients,
    method,
    allergens,
    dietTags: Array.isArray(body.dietTags) ? body.dietTags.map(String) : [],
    conditionTags: Array.isArray(body.conditionTags) ? body.conditionTags.map(String) : [],
    iddsiFood: body.iddsiFood == null || body.iddsiFood === "" ? null : Number(body.iddsiFood),
    iddsiFluid: body.iddsiFluid == null || body.iddsiFluid === "" ? null : Number(body.iddsiFluid),
    imagePath: body.imagePath ? String(body.imagePath) : null,
    imageCredit: String(body.imageCredit ?? ""),
  };
}
