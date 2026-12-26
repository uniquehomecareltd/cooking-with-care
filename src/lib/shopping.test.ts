import { describe, expect, it } from "vitest";
import { SEED_RECIPES } from "./recipes-seed";
import { buildShoppingList, groupByAisle, shoppingListText } from "./shopping";
import type { Recipe } from "./types";

function asRecipe(id: string): Recipe {
  const recipe = SEED_RECIPES.find((item) => item.id === id);
  if (!recipe) throw new Error(id);
  return { ...recipe, isSeed: true, isFavourite: false };
}

describe("shopping list", () => {
  it("groups ingredients by aisle and marks cupboard items", () => {
    const items = buildShoppingList(
      [asRecipe("porridge-honey-banana"), asRecipe("fruit-crumble")],
      ["milk"],
    );
    const milk = items.find((item) => item.key === "milk");
    expect(milk?.inCupboard).toBe(true);
    const groups = groupByAisle(items);
    expect(groups.some((group) => group.aisle === "Dairy & eggs")).toBe(true);
    expect(shoppingListText(items, "Weekly list")).toContain("already in");
    expect(shoppingListText(items, "Weekly list")).toContain("Check cupboards");
    expect(shoppingListText(items, "Weekly list", { stillToBuyOnly: true })).not.toContain("Milk");
  });
});
