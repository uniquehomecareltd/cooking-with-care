import { AISLES, type Aisle, type Ingredient, type Recipe, type ShoppingItem } from "./types";

export function itemKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function buildShoppingList(
  recipes: Recipe[],
  cupboardKeys: Iterable<string> = [],
): ShoppingItem[] {
  const cupboard = new Set([...cupboardKeys].map(itemKey));
  const map = new Map<string, ShoppingItem>();

  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      addIngredient(map, ingredient, cupboard);
    }
  }

  return [...map.values()].sort((a, b) => {
    const aisle = AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle);
    if (aisle !== 0) return aisle;
    return a.name.localeCompare(b.name, "en-GB");
  });
}

function addIngredient(
  map: Map<string, ShoppingItem>,
  ingredient: Ingredient,
  cupboard: Set<string>,
) {
  const key = itemKey(ingredient.name);
  const existing = map.get(key);
  if (existing) {
    const quantity = ingredient.quantity.replace(/, if used$/i, "").trim();
    if (quantity && !existing.quantities.includes(quantity)) {
      existing.quantities.push(quantity);
    }
    return;
  }
  map.set(key, {
    key,
    name: ingredient.name,
    quantities: [ingredient.quantity.replace(/, if used$/i, "").trim() || ingredient.quantity],
    aisle: ingredient.aisle,
    inCupboard: cupboard.has(key),
  });
}

export function groupByAisle(items: ShoppingItem[]): { aisle: Aisle; items: ShoppingItem[] }[] {
  return AISLES.map((aisle) => ({
    aisle,
    items: items.filter((item) => item.aisle === aisle),
  })).filter((group) => group.items.length > 0);
}

export function stillToBuy(items: ShoppingItem[]): ShoppingItem[] {
  return items.filter((item) => !item.inCupboard);
}

export function shoppingListText(
  items: ShoppingItem[],
  heading: string,
  options: { stillToBuyOnly?: boolean } = {},
): string {
  const source = options.stillToBuyOnly ? stillToBuy(items) : items;
  const lines = [
    heading,
    "Step 1: Check cupboards and the fridge first. Tick anything already in.",
    "",
  ];
  if (options.stillToBuyOnly) {
    lines.push("Still to buy after the cupboard check:", "");
  }
  for (const group of groupByAisle(source)) {
    lines.push(group.aisle);
    for (const item of group.items) {
      const tick = item.inCupboard ? "[already in]" : "[ ]";
      lines.push(`  ${tick} ${item.name} — ${item.quantities.join("; ")}`);
    }
    lines.push("");
  }
  if (source.length === 0) {
    lines.push("Nothing left to buy after the cupboard check.");
  }
  return lines.join("\n").trim() + "\n";
}
