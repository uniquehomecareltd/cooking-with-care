import { describe, expect, it } from "vitest";
import { adaptationNotes, rescueMeals, recipesForMode } from "./modes";
import { SEED_RECIPES } from "./recipes-seed";
import type { ClientProfile, Recipe } from "./types";

function asRecipes(): Recipe[] {
  return SEED_RECIPES.map((recipe) => ({ ...recipe, isSeed: true, isFavourite: false }));
}

function testClient(overrides: Partial<ClientProfile> = {}): ClientProfile {
  return {
    id: "client-test",
    shareToken: "testtoken",
    displayName: "AB",
    preferredName: "AB",
    town: "",
    allergies: [],
    allergiesVerified: true,
    conditions: [],
    iddsiFood: 7,
    iddsiFluid: 0,
    saltNotes: "",
    preferences: "",
    carePlanNotes: "",
    kitchenNotes: "",
    hydrationNotes: "",
    eatingMode: "",
    axiscareId: null,
    archivedAt: null,
    isSample: false,
    ...overrides,
  };
}

describe("dementia modes", () => {
  it("finds finger foods, Lancashire comfort dishes and high-contrast plates", () => {
    const recipes = asRecipes();
    expect(recipesForMode(recipes, "Finger food").length).toBeGreaterThan(3);
    expect(recipesForMode(recipes, "Lancashire comfort").some((recipe) => recipe.id === "lancashire-hotpot")).toBe(
      true,
    );
    expect(recipesForMode(recipes, "High contrast").length).toBeGreaterThan(3);
  });
});

describe("rescueMeals", () => {
  it("returns up to 3 meals of 15 minutes or less that match kitchen ingredients", () => {
    const meals = rescueMeals(asRecipes(), ["cheese", "bread", "beans"]);
    expect(meals.length).toBeGreaterThan(0);
    expect(meals.length).toBeLessThanOrEqual(3);
    expect(meals.every((recipe) => recipe.prepMinutes + recipe.cookMinutes <= 15)).toBe(true);
  });

  it("does not offer a milk-containing rescue meal when milk is an allergy", () => {
    const client = testClient({ allergies: ["Milk"] });
    const meals = rescueMeals(asRecipes(), ["milk", "banana", "oats"], client);
    expect(meals.length).toBeGreaterThan(0);
    expect(meals.every((recipe) => !recipe.allergens.includes("Milk"))).toBe(true);
  });
});

describe("adaptationNotes", () => {
  it("frames swaps around the care plan and avoids universal targets", () => {
    const recipe = asRecipes().find((item) => item.id === "fruit-crumble")!;
    const notes = [...adaptationNotes(recipe, "soft"), ...adaptationNotes(recipe, "nourish")].join(" ");
    expect(notes).toMatch(/care plan/i);
    expect(notes).not.toMatch(/kcal|\d+\s*g protein|universal calorie/i);
  });
});
