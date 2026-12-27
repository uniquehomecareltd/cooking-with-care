import {
  dietaryUpdatesIfUnchanged,
  pendingAxisCareImports,
  type AxisCareDietaryFields,
} from "./axiscare-clients";
import { sqlUnsafe } from "./db";
import { KNOWN_SAMPLE_CLIENT_IDS, KNOWN_SAMPLE_SHARE_TOKENS } from "./demo-cleanup";
import { SEED_HALL_OF_FAME } from "./hall-of-fame-seed";
import { SEED_RECIPES } from "./recipes-seed";
import { newShareToken } from "./week";

export async function seedIfEmpty(): Promise<void> {
  await removeKnownSampleClients();
  await syncSeedRecipes();
  await syncSeedHallOfFame();
  await syncAxisCareClients();
}

export async function syncAxisCareClients(): Promise<void> {
  const existing = await sqlUnsafe<{ axiscare_id: string | null }>(
    "select axiscare_id from clients where axiscare_id is not null",
  );
  const pending = pendingAxisCareImports(existing.map((row) => row.axiscare_id));
  for (const client of pending) {
    await sqlUnsafe(
      `insert into clients (
        id, share_token, display_name, preferred_name, town, allergies, conditions,
        iddsi_food, iddsi_fluid, salt_notes, preferences, care_plan_notes,
        kitchen_notes, hydration_notes, eating_mode, is_sample, allergies_verified, axiscare_id
      ) values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,'',false,$15,$16)
      on conflict (id) do nothing`,
      [
        `axiscare-${client.axiscareId}`,
        newShareToken(),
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
        client.kitchenNotes,
        client.hydrationNotes,
        client.allergiesVerified,
        client.axiscareId,
      ],
    );
  }
  await applyVerifiedDietaryUpdates();
}

async function applyVerifiedDietaryUpdates(): Promise<void> {
  const rows = await sqlUnsafe<{
    id: string;
    axiscare_id: string;
    allergies: unknown;
    allergies_verified: boolean;
    salt_notes: string;
    preferences: string;
    care_plan_notes: string;
    kitchen_notes: string;
    hydration_notes: string;
    conditions: unknown;
  }>(
    `select id, axiscare_id, allergies, allergies_verified, conditions, salt_notes, preferences, care_plan_notes, kitchen_notes, hydration_notes
     from clients where axiscare_id is not null`,
  );
  for (const row of rows) {
    const allergies = Array.isArray(row.allergies)
      ? (row.allergies as string[])
      : typeof row.allergies === "string"
        ? (JSON.parse(row.allergies) as string[])
        : [];
    const conditions = Array.isArray(row.conditions)
      ? (row.conditions as string[])
      : typeof row.conditions === "string"
        ? (JSON.parse(row.conditions) as string[])
        : [];
    const updates = dietaryUpdatesIfUnchanged(
      {
        allergies,
        allergiesVerified: Boolean(row.allergies_verified),
        conditions: conditions as AxisCareDietaryFields["conditions"],
        saltNotes: row.salt_notes ?? "",
        preferences: row.preferences ?? "",
        carePlanNotes: row.care_plan_notes ?? "",
        kitchenNotes: row.kitchen_notes ?? "",
        hydrationNotes: row.hydration_notes ?? "",
      },
      row.axiscare_id,
    );
    if (Object.keys(updates).length === 0) continue;
    await sqlUnsafe(
      `update clients set
        allergies = coalesce($2::jsonb, allergies),
        allergies_verified = coalesce($3, allergies_verified),
        salt_notes = coalesce($4, salt_notes),
        preferences = coalesce($5, preferences),
        care_plan_notes = coalesce($6, care_plan_notes),
        kitchen_notes = coalesce($7, kitchen_notes),
        hydration_notes = coalesce($8, hydration_notes),
        conditions = coalesce($9::jsonb, conditions),
        updated_at = now()
      where id = $1`,
      [
        row.id,
        updates.allergies ? JSON.stringify(updates.allergies) : null,
        updates.allergiesVerified ?? null,
        updates.saltNotes ?? null,
        updates.preferences ?? null,
        updates.carePlanNotes ?? null,
        updates.kitchenNotes ?? null,
        updates.hydrationNotes ?? null,
        updates.conditions ? JSON.stringify(updates.conditions) : null,
      ],
    );
  }
}

export async function removeKnownSampleClients(): Promise<void> {
  const idPlaceholders = KNOWN_SAMPLE_CLIENT_IDS.map((_, index) => `$${index + 1}`).join(", ");
  const tokenOffset = KNOWN_SAMPLE_CLIENT_IDS.length;
  const tokenPlaceholders = KNOWN_SAMPLE_SHARE_TOKENS.map(
    (_, index) => `$${tokenOffset + index + 1}`,
  ).join(", ");
  await sqlUnsafe(
    `delete from clients
     where id in (${idPlaceholders})
        or share_token in (${tokenPlaceholders})
        or (is_sample = true and id like 'sample-%')`,
    [...KNOWN_SAMPLE_CLIENT_IDS, ...KNOWN_SAMPLE_SHARE_TOKENS],
  );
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

async function syncSeedHallOfFame(): Promise<void> {
  const existing = await sqlUnsafe<{ id: string }>("select id from hall_of_fame");
  const known = new Set(existing.map((row) => row.id));
  for (const entry of SEED_HALL_OF_FAME) {
    if (known.has(entry.id)) continue;
    await sqlUnsafe(
      `insert into hall_of_fame (
        id, recipe_id, title, cook_name, story, image_path, image_credit
      ) values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        entry.id,
        entry.recipeId,
        entry.title,
        entry.cookName,
        entry.story,
        entry.imagePath,
        entry.imageCredit,
      ],
    );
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
