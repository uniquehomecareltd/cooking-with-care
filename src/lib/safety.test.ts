import { describe, expect, it } from "vitest";
import { SEED_RECIPES } from "./recipes-seed";
import { allergenClash, hasBlockingIssue, recipeSafety } from "./safety";
import type { ClientProfile, Recipe } from "./types";

function asRecipe(id: string): Recipe {
  const recipe = SEED_RECIPES.find((item) => item.id === id);
  if (!recipe) throw new Error(id);
  return { ...recipe, isSeed: true, isFavourite: false };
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

describe("allergenClash", () => {
  it("matches UK allergens case-insensitively", () => {
    expect(allergenClash(["Milk", "Eggs"], ["milk"])).toEqual(["Milk"]);
    expect(allergenClash(["Fish"], ["Tree nuts"])).toEqual([]);
  });
});

describe("recipeSafety", () => {
  it("blocks milk recipes when a milk allergy is recorded", () => {
    const client = testClient({ allergies: ["Milk"], conditions: ["Dementia"] });
    const issues = recipeSafety(asRecipe("porridge-honey-banana"), client);
    expect(hasBlockingIssue(issues)).toBe(true);
    expect(issues.some((issue) => issue.kind === "allergen")).toBe(true);
  });

  it("flags IDDSI mismatches for a pureed plan", () => {
    const client = testClient({
      allergies: ["Tree nuts"],
      conditions: ["Dementia"],
      iddsiFood: 4,
      iddsiFluid: 2,
    });
    const issues = recipeSafety(asRecipe("cheese-tomato-sandwich"), client);
    expect(issues.some((issue) => issue.kind === "iddsi-food" && issue.severity === "block")).toBe(
      true,
    );
    const drinkIssues = recipeSafety(asRecipe("warm-cocoa"), client);
    expect(drinkIssues.some((issue) => issue.kind === "iddsi-fluid")).toBe(true);
  });

  it("does not invent a calorie cutoff", () => {
    const client = testClient({
      conditions: ["Diabetes", "Heart Disease / High Blood Pressure"],
    });
    const issues = recipeSafety(asRecipe("baked-salmon-mash"), client);
    expect(issues.every((issue) => !/kcal|calorie target|protein target/i.test(issue.message))).toBe(
      true,
    );
  });
});
