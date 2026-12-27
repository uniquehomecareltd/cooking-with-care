import { CONDITION_TIPS, IDDSI_FLUID, IDDSI_FOOD } from "./constants";
import { iddsiBadgeLabel } from "./clinical";
import type {
  ClientProfile,
  HealthCondition,
  Recipe,
  SafetyIssue,
  UkAllergen,
} from "./types";

export function normaliseAllergen(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function allergenKeys(value: string): string[] {
  const normalised = normaliseAllergen(value);
  if (normalised === "gluten" || normalised === "cereals containing gluten") {
    return ["gluten", "cereals containing gluten"];
  }
  return [normalised];
}

export function allergenClash(
  recipeAllergens: string[],
  clientAllergies: string[],
): string[] {
  const client = new Set(clientAllergies.flatMap(allergenKeys));
  const hits: string[] = [];
  for (const allergen of recipeAllergens) {
    if (allergenKeys(allergen).some((key) => client.has(key))) {
      hits.push(allergen);
    }
  }
  return hits;
}

export function recipeSafety(recipe: Recipe, client: ClientProfile): SafetyIssue[] {
  const issues: SafetyIssue[] = [];
  const clashes = allergenClash(recipe.allergens, client.allergies);
  for (const allergen of clashes) {
    issues.push({
      kind: "allergen",
      severity: "block",
      message: `Contains ${allergen}, which is recorded as an allergy for ${client.preferredName || client.displayName}. Do not serve unless the care plan says otherwise.`,
    });
  }
  if (!client.allergiesVerified) {
    issues.push({
      kind: "allergen",
      severity: "caution",
      message: "Allergies not recorded — confirm with client/family before serving.",
    });
  }

  if (recipe.category === "Nourishing Drinks") {
    const drinkLevel = recipe.iddsiFluid ?? 0;
    if (client.iddsiFluid == null) {
      issues.push({
        kind: "iddsi-fluid",
        severity: "caution",
        message: `${iddsiBadgeLabel(client)} before offering this drink.`,
      });
    } else if (drinkLevel !== client.iddsiFluid) {
      issues.push({
        kind: "iddsi-fluid",
        severity: "block",
        message: `This drink is ${IDDSI_FLUID[drinkLevel] ?? `Level ${drinkLevel}`}, but the prescribed fluid level is ${IDDSI_FLUID[client.iddsiFluid] ?? `Level ${client.iddsiFluid}`}. Follow the SALT plan.`,
      });
    }
  } else if (client.iddsiFood == null) {
    issues.push({
      kind: "iddsi-food",
      severity: "caution",
      message: `${iddsiBadgeLabel(client)} before serving.`,
    });
  } else if (recipe.iddsiFood != null && recipe.iddsiFood !== client.iddsiFood) {
    const softerOk =
      client.iddsiFood === 7 && recipe.iddsiFood >= 6
        ? false
        : recipe.iddsiFood < client.iddsiFood;
    issues.push({
      kind: "iddsi-food",
      severity: softerOk ? "caution" : "block",
      message: softerOk
        ? `This dish is ${IDDSI_FOOD[recipe.iddsiFood] ?? `Level ${recipe.iddsiFood}`}. The prescribed food level is ${IDDSI_FOOD[client.iddsiFood] ?? `Level ${client.iddsiFood}`}. A softer texture may still be suitable — check the SALT plan before serving.`
        : `This dish is ${IDDSI_FOOD[recipe.iddsiFood] ?? `Level ${recipe.iddsiFood}`}, which does not match the prescribed food level ${IDDSI_FOOD[client.iddsiFood] ?? `Level ${client.iddsiFood}`}. Do not serve unless SALT advice says it is safe.`,
    });
  }

  for (const condition of client.conditions) {
    const tip = conditionTipForRecipe(recipe, condition);
    if (tip) {
      issues.push({ kind: "condition", severity: "tip", message: tip });
    }
  }

  return issues;
}

function conditionTipForRecipe(recipe: Recipe, condition: HealthCondition): string | null {
  const tags = recipe.conditionTags.map((t) => t.toLowerCase());
  const diet = recipe.dietTags.map((t) => t.toLowerCase());
  if (condition === "Dementia") {
    if (diet.includes("finger food") || tags.includes("dementia")) {
      return "Dementia-friendly: familiar, easy to eat, and suitable as a calm mealtime option.";
    }
    return CONDITION_TIPS.Dementia[0];
  }
  if (condition === "COPD") {
    if (diet.includes("soft") || recipe.iddsiFood === 6 || recipe.category === "Nourishing Drinks") {
      return "COPD: softer, smaller portions are often easier when breathing makes eating tiring.";
    }
    return CONDITION_TIPS.COPD[0];
  }
  if (condition === "Diabetes" || condition === "Diabetes in remission") {
    return "Diabetes: follow this person's care plan, GP or dietitian advice. This app does not set a universal carbohydrate target.";
  }
  if (condition === "Coeliac") {
    return "Coeliac: serve gluten-free food and avoid cross-contamination.";
  }
  if (condition === "Diverticulitis / gastric reflux") {
    return "Diverticulitis or reflux: follow the care plan for meal size and trigger foods.";
  }
  if (condition === "Crohn's with ileostomy") {
    return "Crohn's with ileostomy: follow stoma team fluid and diet guidance and report dehydration urgently.";
  }
  if (condition === "Gallstones") {
    return "Gallstones: a low-fat diet is recorded. Follow the care plan.";
  }
  if (condition === "End of life") {
    return "End of life: offer food and drinks gently and never force them.";
  }
  if (condition === "Heart Disease / High Blood Pressure") {
    if (diet.includes("lower salt")) {
      return "Heart health: this recipe is planned with gentle seasoning. Still follow the care plan for salt.";
    }
    return CONDITION_TIPS["Heart Disease / High Blood Pressure"][0];
  }
  if (condition === "Kidney Disease") {
    return "Kidney disease: check this recipe against the renal dietitian or care plan. Do not apply a standard restriction.";
  }
  if (condition === "Frailty / Poor Appetite") {
    if (diet.includes("nourishing") || recipe.category === "Nourishing Drinks" || recipe.category === "Puddings") {
      return "Poor appetite: small nourishing portions and milky extras can help. Record what was actually eaten.";
    }
    return CONDITION_TIPS["Frailty / Poor Appetite"][0];
  }
  if (condition === "Recovery") {
    return CONDITION_TIPS.Recovery[0];
  }
  return null;
}

export function recipeScoreForClient(recipe: Recipe, client: ClientProfile): number {
  const issues = recipeSafety(recipe, client);
  if (issues.some((i) => i.severity === "block")) return -100;
  let score = 0;
  if (issues.some((i) => i.severity === "caution")) score -= 5;
  for (const condition of client.conditions) {
    if (recipe.conditionTags.includes(condition)) score += 4;
  }
  if (client.conditions.includes("Dementia") && recipe.dietTags.includes("Finger food")) score += 3;
  if (client.conditions.includes("Frailty / Poor Appetite") && recipe.dietTags.includes("Nourishing")) {
    score += 3;
  }
  if (recipe.isFavourite) score += 1;
  return score;
}

export function hasBlockingIssue(issues: SafetyIssue[]): boolean {
  return issues.some((issue) => issue.severity === "block");
}

export function uniqueAllergens(values: string[]): UkAllergen[] {
  return [...new Set(values)] as UkAllergen[];
}
