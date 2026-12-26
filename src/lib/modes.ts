import { hasBlockingIssue, recipeSafety } from "./safety";
import type { ClientProfile, Recipe } from "./types";

export const DEMENTIA_MODES = [
  {
    id: "finger-foods",
    tag: "Finger food",
    title: "Finger Foods & Grazing",
    summary:
      "For people who walk with purpose, find cutlery tricky, or eat better little and often.",
    tips: [
      "Offer small pieces that can be picked up safely, and stay nearby if prompting is needed.",
      "Leave a small grazing plate within reach if the care plan allows, then check what was actually eaten.",
      "Keep the plate plain and uncluttered so each piece is easy to see and pick up.",
    ],
  },
  {
    id: "lancashire-comfort",
    tag: "Lancashire comfort",
    title: "Nostalgic Lancashire Comfort Dishes",
    summary:
      "Familiar dishes such as Lancashire hotpot, fruit crumble and rice pudding can spark appetite and memory.",
    tips: [
      "Use the names and flavours the person grew up with, and talk about the meal without quizzing them.",
      "Serve a smaller first portion of a favourite dish rather than a large unfamiliar plate.",
      "If a planned meal is refused, a known comfort dish is often a safer next offer than a new recipe.",
    ],
  },
  {
    id: "high-contrast",
    tag: "High contrast",
    title: "High-Contrast Visual Plating Tips",
    summary: "Simple colour cues help food stand out clearly on the plate.",
    tips: [
      "Use a plain plate that contrasts with the food: a dark plate for pale mash, or a white plate for tomato sauce.",
      "Keep sauces, vegetables and meat visually separate where that helps the person recognise the meal.",
      "Avoid patterned plates, cluttered trays and poor lighting at the table.",
    ],
  },
] as const;

export type DementiaModeId = (typeof DEMENTIA_MODES)[number]["id"];

export function totalMinutes(recipe: Recipe): number {
  return recipe.prepMinutes + recipe.cookMinutes;
}

export function recipeHasTag(recipe: Recipe, tag: string): boolean {
  return recipe.dietTags.some((item) => item.toLowerCase() === tag.toLowerCase());
}

export function recipesForMode(recipes: Recipe[], tag: string): Recipe[] {
  return recipes.filter((recipe) => recipeHasTag(recipe, tag));
}

function ingredientHaystack(recipe: Recipe): string {
  return `${recipe.title} ${recipe.ingredients.map((item) => item.name).join(" ")}`.toLowerCase();
}

export function matchCount(recipe: Recipe, terms: string[]): number {
  if (terms.length === 0) return 0;
  const hay = ingredientHaystack(recipe);
  return terms.filter((term) => hay.includes(term)).length;
}

export function isSafeForClient(recipe: Recipe, client: ClientProfile | null): boolean {
  if (!client) return true;
  return !hasBlockingIssue(recipeSafety(recipe, client));
}

export function rescueMeals(
  recipes: Recipe[],
  terms: string[],
  client: ClientProfile | null = null,
  limit = 3,
): Recipe[] {
  const scored = recipes
    .filter((recipe) => totalMinutes(recipe) <= 15)
    .filter((recipe) => isSafeForClient(recipe, client))
    .map((recipe) => {
      const hits = matchCount(recipe, terms);
      const comforting =
        (recipeHasTag(recipe, "Familiar") ||
          recipeHasTag(recipe, "Lancashire comfort") ||
          recipe.conditionTags.includes("Dementia")
          ? 2
          : 0) + (recipeHasTag(recipe, "Finger food") ? 1 : 0);
      return { recipe, hits, comforting, minutes: totalMinutes(recipe) };
    })
    .filter((item) => terms.length === 0 || item.hits > 0)
    .sort(
      (a, b) =>
        b.hits - a.hits ||
        b.comforting - a.comforting ||
        a.minutes - b.minutes ||
        a.recipe.title.localeCompare(b.recipe.title, "en-GB"),
    );
  return scored.slice(0, limit).map((item) => item.recipe);
}

export type AdaptationMode = "as-written" | "soft" | "nourish";

export function adaptationNotes(recipe: Recipe, mode: AdaptationMode): string[] {
  const care =
    "Follow this person's care plan, GP, dietitian or SALT guidance. Do not change texture or add fortification unless that advice supports it.";
  if (mode === "as-written") {
    return [
      care,
      recipe.iddsiFood != null
        ? `As written, this dish is planned around IDDSI food Level ${recipe.iddsiFood}. Check it still matches the prescribed level before serving.`
        : `As written, this drink is planned around IDDSI fluid Level ${recipe.iddsiFluid ?? 0}. Thicken only if the SALT plan says to.`,
    ];
  }
  if (mode === "soft") {
    if (recipe.category === "Nourishing Drinks") {
      return [
        care,
        "Do not thicken this drink unless the SALT plan prescribes a thicker IDDSI fluid level.",
        "Serve in the cup the person usually manages, and stop if coughing or a wet voice appears.",
      ];
    }
    return [
      care,
      "If a softer meal is prescribed, cook vegetables and meat until they break easily with a fork, and add a little gravy, milk or sauce so the food stays moist.",
      "Mash, flake or cut the food to the size that matches the prescribed IDDSI level. Do not guess a new texture.",
      "Check for bones, skin, pips and hard crusts before serving.",
    ];
  }
  return [
    care,
    "If the care plan supports gentle extra nourishment, use familiar extras the person already enjoys, such as butter, cheese, milk, yoghurt or custard, rather than a large unfamiliar plate.",
    "Offer a smaller portion first, then seconds if wanted. Record what was actually eaten.",
    "Use only the extras agreed for this person. Do not apply a standard nourishment figure.",
  ];
}
