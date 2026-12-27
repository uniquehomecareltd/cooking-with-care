import type {
  ClientProfile,
  FamilyNote,
  FamilyPick,
  HallOfFameEntry,
  ClientAllergen,
  HealthCondition,
  Ingredient,
  MealPlanItem,
  MealSlot,
  NourishmentLog,
  Recipe,
  RecipeCategory,
  UkAllergen,
} from "./types";

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function mapRecipe(row: Record<string, unknown>): Recipe {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as RecipeCategory,
    summary: String(row.summary ?? ""),
    prepMinutes: Number(row.prep_minutes ?? 0),
    cookMinutes: Number(row.cook_minutes ?? 0),
    servings: Number(row.servings ?? 1),
    ingredients: asArray<Ingredient>(row.ingredients),
    method: asArray<string>(row.method),
    allergens: asArray<UkAllergen>(row.allergens),
    dietTags: asArray<string>(row.diet_tags),
    conditionTags: asArray<string>(row.condition_tags),
    iddsiFood: row.iddsi_food == null ? null : Number(row.iddsi_food),
    iddsiFluid: row.iddsi_fluid == null ? null : Number(row.iddsi_fluid),
    imagePath: row.image_path ? String(row.image_path) : null,
    imageCredit: String(row.image_credit ?? ""),
    isSeed: Boolean(row.is_seed),
    isFavourite: Boolean(row.is_favourite),
  };
}

export function mapClient(row: Record<string, unknown>): ClientProfile {
  return {
    id: String(row.id),
    shareToken: String(row.share_token),
    displayName: String(row.display_name),
    preferredName: String(row.preferred_name ?? ""),
    town: String(row.town ?? ""),
    allergies: asArray<ClientAllergen>(row.allergies),
    allergiesVerified: Boolean(row.allergies_verified),
    conditions: asArray<HealthCondition>(row.conditions),
    iddsiFood: row.iddsi_food == null ? null : Number(row.iddsi_food),
    iddsiFluid: row.iddsi_fluid == null ? null : Number(row.iddsi_fluid),
    saltNotes: String(row.salt_notes ?? ""),
    preferences: String(row.preferences ?? ""),
    carePlanNotes: String(row.care_plan_notes ?? ""),
    kitchenNotes: String(row.kitchen_notes ?? ""),
    hydrationNotes: String(row.hydration_notes ?? ""),
    eatingMode: String(row.eating_mode ?? ""),
    axiscareId: row.axiscare_id ? String(row.axiscare_id) : null,
    archivedAt: row.archived_at ? String(row.archived_at) : null,
    isSample: Boolean(row.is_sample),
  };
}

function asDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

export function mapPlanItem(row: Record<string, unknown>): MealPlanItem {
  return {
    id: String(row.id),
    clientId: String(row.client_id),
    weekStart: asDate(row.week_start),
    dayOfWeek: Number(row.day_of_week),
    slot: row.slot as MealSlot,
    recipeId: String(row.recipe_id),
  };
}

export function mapFamilyPick(row: Record<string, unknown>): FamilyPick {
  return {
    clientId: String(row.client_id),
    weekStart: asDate(row.week_start),
    dayOfWeek: Number(row.day_of_week),
    slot: row.slot as MealSlot,
    recipeId: String(row.recipe_id),
  };
}

export function mapFamilyNote(row: Record<string, unknown>): FamilyNote {
  return {
    id: String(row.id),
    clientId: String(row.client_id),
    weekStart: asDate(row.week_start),
    note: String(row.note),
    createdAt: String(row.created_at),
  };
}

export function mapNourishmentLog(row: Record<string, unknown>): NourishmentLog {
  return {
    id: String(row.id),
    clientId: String(row.client_id),
    loggedOn: asDate(row.logged_on),
    mealSlot: String(row.meal_slot ?? ""),
    textureNotes: String(row.texture_notes ?? ""),
    amountEaten: String(row.amount_eaten ?? ""),
    drinksNotes: String(row.drinks_notes ?? ""),
    notes: String(row.notes ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapHallOfFame(row: Record<string, unknown>): HallOfFameEntry {
  return {
    id: String(row.id),
    recipeId: row.recipe_id ? String(row.recipe_id) : null,
    title: String(row.title),
    cookName: String(row.cook_name ?? ""),
    story: String(row.story ?? ""),
    imagePath: row.image_path ? String(row.image_path) : null,
    imageCredit: String(row.image_credit ?? ""),
  };
}
