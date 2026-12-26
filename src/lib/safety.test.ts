import { describe, expect, it } from "vitest";
import { SEED_CLIENTS } from "./clients-seed";
import { SEED_RECIPES } from "./recipes-seed";
import { allergenClash, hasBlockingIssue, recipeSafety } from "./safety";
import type { Recipe } from "./types";

function asRecipe(id: string): Recipe {
  const recipe = SEED_RECIPES.find((item) => item.id === id);
  if (!recipe) throw new Error(id);
  return { ...recipe, isSeed: true, isFavourite: false };
}

describe("allergenClash", () => {
  it("matches UK allergens case-insensitively", () => {
    expect(allergenClash(["Milk", "Eggs"], ["milk"])).toEqual(["Milk"]);
    expect(allergenClash(["Fish"], ["Tree nuts"])).toEqual([]);
  });
});

describe("recipeSafety", () => {
  it("blocks milk recipes for Margaret's sample milk allergy", () => {
    const margaret = SEED_CLIENTS.find((client) => client.id === "sample-margaret-hale")!;
    const issues = recipeSafety(asRecipe("porridge-honey-banana"), margaret);
    expect(hasBlockingIssue(issues)).toBe(true);
    expect(issues.some((issue) => issue.kind === "allergen")).toBe(true);
  });

  it("flags IDDSI mismatches for Dorothy's pureed plan", () => {
    const dorothy = SEED_CLIENTS.find((client) => client.id === "sample-dorothy-ellis")!;
    const issues = recipeSafety(asRecipe("cheese-tomato-sandwich"), dorothy);
    expect(issues.some((issue) => issue.kind === "iddsi-food" && issue.severity === "block")).toBe(
      true,
    );
    const drinkIssues = recipeSafety(asRecipe("warm-cocoa"), dorothy);
    expect(drinkIssues.some((issue) => issue.kind === "iddsi-fluid")).toBe(true);
  });

  it("does not invent a calorie cutoff", () => {
    const patricia = SEED_CLIENTS.find((client) => client.id === "sample-patricia-quinn")!;
    const issues = recipeSafety(asRecipe("baked-salmon-mash"), patricia);
    expect(issues.every((issue) => !/kcal|calorie target|protein target/i.test(issue.message))).toBe(
      true,
    );
  });
});
