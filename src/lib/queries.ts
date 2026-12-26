import { sql } from "./db";
import { mapClient, mapFamilyNote, mapFamilyPick, mapPlanItem, mapRecipe } from "./map";
import { recipeSafety } from "./safety";
import { buildShoppingList } from "./shopping";
import type {
  ClientProfile,
  FamilyNote,
  FamilyPick,
  MealPlanItem,
  MealSlot,
  Recipe,
  ShoppingItem,
} from "./types";
import { mondayOf, newId, newShareToken } from "./week";

export async function listRecipes(): Promise<Recipe[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from recipes order by category, title",
  );
  return rows.map(mapRecipe);
}

export async function getRecipe(id: string): Promise<Recipe | null> {
  const rows = await sql<Record<string, unknown>>("select * from recipes where id = $1", [id]);
  return rows[0] ? mapRecipe(rows[0]) : null;
}

export async function saveRecipe(
  input: Omit<Recipe, "isSeed" | "isFavourite"> & { isFavourite?: boolean },
  existingId?: string,
): Promise<Recipe> {
  const id = existingId ?? (input.id || newId("recipe"));
  const current = existingId ? await getRecipe(existingId) : null;
  await sql(
    `insert into recipes (
      id, title, category, summary, prep_minutes, cook_minutes, servings,
      ingredients, method, allergens, diet_tags, condition_tags,
      iddsi_food, iddsi_fluid, image_path, image_credit, is_seed, is_favourite, updated_at
    ) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12::jsonb,$13,$14,$15,$16,$17,$18, now())
    on conflict (id) do update set
      title = excluded.title,
      category = excluded.category,
      summary = excluded.summary,
      prep_minutes = excluded.prep_minutes,
      cook_minutes = excluded.cook_minutes,
      servings = excluded.servings,
      ingredients = excluded.ingredients,
      method = excluded.method,
      allergens = excluded.allergens,
      diet_tags = excluded.diet_tags,
      condition_tags = excluded.condition_tags,
      iddsi_food = excluded.iddsi_food,
      iddsi_fluid = excluded.iddsi_fluid,
      image_path = excluded.image_path,
      image_credit = excluded.image_credit,
      is_favourite = excluded.is_favourite,
      updated_at = now()`,
    [
      id,
      input.title,
      input.category,
      input.summary,
      input.prepMinutes,
      input.cookMinutes,
      input.servings,
      JSON.stringify(input.ingredients),
      JSON.stringify(input.method),
      JSON.stringify(input.allergens),
      JSON.stringify(input.dietTags),
      JSON.stringify(input.conditionTags),
      input.iddsiFood,
      input.iddsiFluid,
      input.imagePath,
      input.imageCredit,
      current?.isSeed ?? false,
      input.isFavourite ?? current?.isFavourite ?? false,
    ],
  );
  const saved = await getRecipe(id);
  if (!saved) throw new Error("Recipe could not be saved");
  return saved;
}

export async function setFavourite(id: string, isFavourite: boolean): Promise<void> {
  await sql("update recipes set is_favourite = $2, updated_at = now() where id = $1", [
    id,
    isFavourite,
  ]);
}

export async function listClients(): Promise<ClientProfile[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from clients order by display_name",
  );
  return rows.map(mapClient);
}

export async function getClient(id: string): Promise<ClientProfile | null> {
  const rows = await sql<Record<string, unknown>>("select * from clients where id = $1", [id]);
  return rows[0] ? mapClient(rows[0]) : null;
}

export async function getClientByToken(token: string): Promise<ClientProfile | null> {
  const rows = await sql<Record<string, unknown>>(
    "select * from clients where share_token = $1",
    [token],
  );
  return rows[0] ? mapClient(rows[0]) : null;
}

export async function saveClient(
  input: Omit<ClientProfile, "id" | "shareToken" | "isSample"> & {
    id?: string;
    shareToken?: string;
    isSample?: boolean;
  },
): Promise<ClientProfile> {
  const id = input.id ?? newId("client");
  const existing = input.id ? await getClient(input.id) : null;
  const shareToken = existing?.shareToken ?? input.shareToken ?? newShareToken();
  await sql(
    `insert into clients (
      id, share_token, display_name, preferred_name, town, allergies, conditions,
      iddsi_food, iddsi_fluid, salt_notes, preferences, care_plan_notes, is_sample, updated_at
    ) values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11,$12,$13, now())
    on conflict (id) do update set
      display_name = excluded.display_name,
      preferred_name = excluded.preferred_name,
      town = excluded.town,
      allergies = excluded.allergies,
      conditions = excluded.conditions,
      iddsi_food = excluded.iddsi_food,
      iddsi_fluid = excluded.iddsi_fluid,
      salt_notes = excluded.salt_notes,
      preferences = excluded.preferences,
      care_plan_notes = excluded.care_plan_notes,
      updated_at = now()`,
    [
      id,
      shareToken,
      input.displayName,
      input.preferredName,
      input.town,
      JSON.stringify(input.allergies),
      JSON.stringify(input.conditions),
      input.iddsiFood,
      input.iddsiFluid,
      input.saltNotes,
      input.preferences,
      input.carePlanNotes,
      existing?.isSample ?? input.isSample ?? false,
    ],
  );
  const saved = await getClient(id);
  if (!saved) throw new Error("Client could not be saved");
  return saved;
}

export async function listPlanItems(
  clientId: string,
  weekStart = mondayOf(),
): Promise<MealPlanItem[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from meal_plan_items where client_id = $1 and week_start = $2 order by day_of_week, slot",
    [clientId, weekStart],
  );
  return rows.map(mapPlanItem);
}

export async function setPlanItem(
  clientId: string,
  weekStart: string,
  dayOfWeek: number,
  slot: MealSlot,
  recipeId: string | null,
): Promise<void> {
  if (!recipeId) {
    await sql(
      "delete from meal_plan_items where client_id = $1 and week_start = $2 and day_of_week = $3 and slot = $4",
      [clientId, weekStart, dayOfWeek, slot],
    );
    return;
  }
  await sql(
    `insert into meal_plan_items (id, client_id, week_start, day_of_week, slot, recipe_id)
     values ($1,$2,$3,$4,$5,$6)
     on conflict (client_id, week_start, day_of_week, slot)
     do update set recipe_id = excluded.recipe_id`,
    [newId("plan"), clientId, weekStart, dayOfWeek, slot, recipeId],
  );
}

export async function listFamilyPicks(
  clientId: string,
  weekStart = mondayOf(),
): Promise<FamilyPick[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from family_picks where client_id = $1 and week_start = $2 order by day_of_week, slot",
    [clientId, weekStart],
  );
  return rows.map(mapFamilyPick);
}

export async function setFamilyPick(
  clientId: string,
  weekStart: string,
  dayOfWeek: number,
  slot: MealSlot,
  recipeId: string | null,
): Promise<void> {
  if (!recipeId) {
    await sql(
      "delete from family_picks where client_id = $1 and week_start = $2 and day_of_week = $3 and slot = $4",
      [clientId, weekStart, dayOfWeek, slot],
    );
    return;
  }
  await sql(
    `insert into family_picks (client_id, week_start, day_of_week, slot, recipe_id)
     values ($1,$2,$3,$4,$5)
     on conflict (client_id, week_start, day_of_week, slot)
     do update set recipe_id = excluded.recipe_id`,
    [clientId, weekStart, dayOfWeek, slot, recipeId],
  );
}

export async function listFamilyNotes(
  clientId: string,
  weekStart = mondayOf(),
): Promise<FamilyNote[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from family_notes where client_id = $1 and week_start = $2 order by created_at desc",
    [clientId, weekStart],
  );
  return rows.map(mapFamilyNote);
}

export async function addFamilyNote(
  clientId: string,
  weekStart: string,
  note: string,
): Promise<FamilyNote> {
  const id = newId("note");
  await sql(
    "insert into family_notes (id, client_id, week_start, note) values ($1,$2,$3,$4)",
    [id, clientId, weekStart, note],
  );
  const notes = await listFamilyNotes(clientId, weekStart);
  const saved = notes.find((item) => item.id === id);
  if (!saved) throw new Error("Note could not be saved");
  return saved;
}

export async function listCupboard(
  clientId: string,
  weekStart: string,
): Promise<string[]> {
  const rows = await sql<{ item_key: string }>(
    "select item_key from cupboard_items where client_id = $1 and week_start = $2 and in_cupboard = true",
    [clientId, weekStart],
  );
  return rows.map((row) => row.item_key);
}

export async function setCupboardItem(
  clientId: string,
  weekStart: string,
  itemKey: string,
  inCupboard: boolean,
): Promise<void> {
  await sql(
    `insert into cupboard_items (client_id, week_start, item_key, in_cupboard)
     values ($1,$2,$3,$4)
     on conflict (client_id, week_start, item_key)
     do update set in_cupboard = excluded.in_cupboard`,
    [clientId, weekStart, itemKey, inCupboard],
  );
}

export async function shoppingForRecipes(
  clientId: string,
  weekStart: string,
  recipeIds: string[],
): Promise<ShoppingItem[]> {
  const recipes = (await listRecipes()).filter((recipe) => recipeIds.includes(recipe.id));
  const cupboard = await listCupboard(clientId, weekStart);
  return buildShoppingList(recipes, cupboard);
}

export async function dashboardData() {
  const [clients, recipes] = await Promise.all([listClients(), listRecipes()]);
  const week = mondayOf();
  const warningClients: { client: ClientProfile; count: number }[] = [];
  for (const client of clients) {
    const items = await listPlanItems(client.id, week);
    let count = 0;
    for (const item of items) {
      const recipe = recipes.find((entry) => entry.id === item.recipeId);
      if (!recipe) continue;
      if (recipeSafety(recipe, client).some((issue) => issue.severity === "block")) count += 1;
    }
    if (count > 0) warningClients.push({ client, count });
  }
  return {
    clients,
    recipes,
    favourites: recipes.filter((recipe) => recipe.isFavourite),
    featured: recipes.filter((recipe) => recipe.imagePath),
    warningClients,
    week,
  };
}
