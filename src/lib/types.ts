export const UK_ALLERGENS = [
  "Celery",
  "Cereals containing gluten",
  "Crustaceans",
  "Eggs",
  "Fish",
  "Lupin",
  "Milk",
  "Molluscs",
  "Mustard",
  "Peanuts",
  "Sesame",
  "Soybeans",
  "Sulphur dioxide/sulphites",
  "Tree nuts",
] as const;

export type UkAllergen = (typeof UK_ALLERGENS)[number];

export const CLIENT_ALLERGENS = [...UK_ALLERGENS, "Gluten"] as const;
export type ClientAllergen = (typeof CLIENT_ALLERGENS)[number];

export const HEALTH_CONDITIONS = [
  "Dementia",
  "COPD",
  "Diabetes",
  "Diabetes in remission",
  "Coeliac",
  "Diverticulitis / gastric reflux",
  "Crohn's with ileostomy",
  "Gallstones",
  "End of life",
  "Heart Disease / High Blood Pressure",
  "Kidney Disease",
  "Frailty / Poor Appetite",
  "Recovery",
] as const;

export type HealthCondition = (typeof HEALTH_CONDITIONS)[number];

export const RECIPE_CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Soups",
  "Snacks",
  "Nourishing Drinks",
  "Puddings",
] as const;

export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];

export const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "snack", "drink"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const AISLES = [
  "Fruit & vegetables",
  "Meat & fish",
  "Dairy & eggs",
  "Bakery",
  "Cupboard",
  "Frozen",
  "Drinks",
  "Herbs, spices & sauces",
] as const;

export type Aisle = (typeof AISLES)[number];

export type Ingredient = {
  name: string;
  quantity: string;
  aisle: Aisle;
};

export type Recipe = {
  id: string;
  title: string;
  category: RecipeCategory;
  summary: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  ingredients: Ingredient[];
  method: string[];
  allergens: UkAllergen[];
  dietTags: string[];
  conditionTags: string[];
  iddsiFood: number | null;
  iddsiFluid: number | null;
  imagePath: string | null;
  imageCredit: string;
  isSeed: boolean;
  isFavourite: boolean;
};

export type ClientProfile = {
  id: string;
  shareToken: string;
  displayName: string;
  preferredName: string;
  town: string;
  allergies: ClientAllergen[];
  allergiesVerified: boolean;
  conditions: HealthCondition[];
  iddsiFood: number | null;
  iddsiFluid: number | null;
  saltNotes: string;
  preferences: string;
  carePlanNotes: string;
  kitchenNotes: string;
  hydrationNotes: string;
  eatingMode: string;
  axiscareId: string | null;
  archivedAt: string | null;
  isSample: boolean;
};

export type NourishmentLog = {
  id: string;
  clientId: string;
  loggedOn: string;
  mealSlot: string;
  textureNotes: string;
  amountEaten: string;
  drinksNotes: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type HallOfFameEntry = {
  id: string;
  recipeId: string | null;
  title: string;
  cookName: string;
  story: string;
  imagePath: string | null;
  imageCredit: string;
};

export type MealPlanItem = {
  id: string;
  clientId: string;
  weekStart: string;
  dayOfWeek: number;
  slot: MealSlot;
  recipeId: string;
};

export type FamilyPick = {
  clientId: string;
  weekStart: string;
  dayOfWeek: number;
  slot: MealSlot;
  recipeId: string;
};

export type FamilyNote = {
  id: string;
  clientId: string;
  weekStart: string;
  note: string;
  createdAt: string;
};

export type SafetyIssue = {
  kind: "allergen" | "iddsi-food" | "iddsi-fluid" | "condition";
  severity: "block" | "caution" | "tip";
  message: string;
};

export type ShoppingItem = {
  key: string;
  name: string;
  quantities: string[];
  aisle: Aisle;
  inCupboard: boolean;
};
