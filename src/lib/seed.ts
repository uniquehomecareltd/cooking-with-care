import { sqlUnsafe } from "./db";
import { SEED_CLIENTS } from "./clients-seed";
import { SEED_RECIPES } from "./recipes-seed";
import { mondayOf, newId } from "./week";

export async function seedIfEmpty(): Promise<void> {
  await syncSeedRecipes();

  const clientCount = await sqlUnsafe<{ count: string }>("select count(*)::text as count from clients");
  if (Number(clientCount[0]?.count ?? 0) === 0) {
    for (const client of SEED_CLIENTS) {
      await sqlUnsafe(
        `insert into clients (
          id, share_token, display_name, preferred_name, town, allergies, conditions,
          iddsi_food, iddsi_fluid, salt_notes, preferences, care_plan_notes, is_sample
        ) values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11,$12,$13)`,
        [
          client.id,
          client.shareToken,
          client.displayName,
          client.preferredName,
          client.town,
          JSON.stringify(client.allergies),
          JSON.stringify(client.conditions),
          client.iddsiFood,
          client.iddsiFluid,
          client.saltNotes,
          client.preferences,
          client.carePlanNotes,
          client.isSample,
        ],
      );
    }
    await seedSamplePlans();
  }
}

async function syncSeedRecipes(): Promise<void> {
  const existing = await sqlUnsafe<{ id: string; is_seed: boolean }>(
    "select id, is_seed from recipes",
  );
  const byId = new Map(existing.map((row) => [row.id, row]));
  for (const recipe of SEED_RECIPES) {
    const current = byId.get(recipe.id);
    if (!current) {
      await insertRecipe(recipe, true);
      continue;
    }
    if (current.is_seed) {
      await refreshSeedRecipe(recipe);
    }
  }
}

async function insertRecipe(
  recipe: (typeof SEED_RECIPES)[number],
  isSeed: boolean,
): Promise<void> {
  await sqlUnsafe(
    `insert into recipes (
      id, title, category, summary, prep_minutes, cook_minutes, servings,
      ingredients, method, allergens, diet_tags, condition_tags,
      iddsi_food, iddsi_fluid, image_path, image_credit, is_seed, is_favourite
    ) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12::jsonb,$13,$14,$15,$16,$17,false)`,
    recipeValues(recipe, isSeed),
  );
}

async function refreshSeedRecipe(recipe: (typeof SEED_RECIPES)[number]): Promise<void> {
  await sqlUnsafe(
    `update recipes set
      title = $2,
      category = $3,
      summary = $4,
      prep_minutes = $5,
      cook_minutes = $6,
      servings = $7,
      ingredients = $8::jsonb,
      method = $9::jsonb,
      allergens = $10::jsonb,
      diet_tags = $11::jsonb,
      condition_tags = $12::jsonb,
      iddsi_food = $13,
      iddsi_fluid = $14,
      image_path = $15,
      image_credit = $16,
      updated_at = now()
    where id = $1 and is_seed = true`,
    [
      recipe.id,
      recipe.title,
      recipe.category,
      recipe.summary,
      recipe.prepMinutes,
      recipe.cookMinutes,
      recipe.servings,
      JSON.stringify(recipe.ingredients),
      JSON.stringify(recipe.method),
      JSON.stringify(recipe.allergens),
      JSON.stringify(recipe.dietTags),
      JSON.stringify(recipe.conditionTags),
      recipe.iddsiFood,
      recipe.iddsiFluid,
      recipe.imagePath,
      recipe.imageCredit,
    ],
  );
}

function recipeValues(recipe: (typeof SEED_RECIPES)[number], isSeed: boolean) {
  return [
    recipe.id,
    recipe.title,
    recipe.category,
    recipe.summary,
    recipe.prepMinutes,
    recipe.cookMinutes,
    recipe.servings,
    JSON.stringify(recipe.ingredients),
    JSON.stringify(recipe.method),
    JSON.stringify(recipe.allergens),
    JSON.stringify(recipe.dietTags),
    JSON.stringify(recipe.conditionTags),
    recipe.iddsiFood,
    recipe.iddsiFluid,
    recipe.imagePath,
    recipe.imageCredit,
    isSeed,
  ];
}

async function seedSamplePlans(): Promise<void> {
  const week = mondayOf();
  const plans: Array<[string, number, string, string]> = [
    ["sample-margaret-hale", 0, "breakfast", "porridge-honey-banana"],
    ["sample-margaret-hale", 0, "lunch", "fish-pie"],
    ["sample-margaret-hale", 0, "dinner", "chicken-tomato-pepper"],
    ["sample-margaret-hale", 0, "snack", "stewed-apple-custard"],
    ["sample-margaret-hale", 0, "drink", "warm-cocoa"],
    ["sample-arthur-bennett", 0, "breakfast", "porridge-honey-banana"],
    ["sample-arthur-bennett", 0, "lunch", "cream-chicken-soup"],
    ["sample-arthur-bennett", 0, "dinner", "sausage-mash-gravy"],
    ["sample-arthur-bennett", 0, "drink", "banana-milkshake"],
    ["sample-patricia-quinn", 0, "breakfast", "overnight-oats-apple"],
    ["sample-patricia-quinn", 0, "lunch", "vegetable-broth"],
    ["sample-patricia-quinn", 0, "dinner", "baked-salmon-mash"],
    ["sample-dorothy-ellis", 0, "breakfast", "porridge-honey-banana"],
    ["sample-dorothy-ellis", 0, "lunch", "tomato-soup-bread"],
    ["sample-dorothy-ellis", 0, "dinner", "shepherds-pie"],
  ];
  for (const [clientId, day, slot, recipeId] of plans) {
    await sqlUnsafe(
      `insert into meal_plan_items (id, client_id, week_start, day_of_week, slot, recipe_id)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (client_id, week_start, day_of_week, slot) do nothing`,
      [newId("plan"), clientId, week, day, slot, recipeId],
    );
  }
}
