import type { HealthCondition, MealSlot, RecipeCategory } from "./types";

export const IDDSI_FOOD: Record<number, string> = {
  3: "Level 3 — Liquidised",
  4: "Level 4 — Pureed",
  5: "Level 5 — Minced & moist",
  6: "Level 6 — Soft & bite-sized",
  7: "Level 7 — Regular / easy to chew",
};

export const IDDSI_FLUID: Record<number, string> = {
  0: "Level 0 — Thin",
  1: "Level 1 — Slightly thick",
  2: "Level 2 — Mildly thick",
  3: "Level 3 — Moderately thick",
  4: "Level 4 — Extremely thick",
};

export const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
  drink: "Drink",
};

export const CATEGORY_FOR_SLOT: Record<MealSlot, RecipeCategory[]> = {
  breakfast: ["Breakfast"],
  lunch: ["Lunch", "Soups"],
  dinner: ["Dinner", "Soups"],
  snack: ["Snacks", "Puddings"],
  drink: ["Nourishing Drinks"],
};

export const CONDITION_TIPS: Record<HealthCondition, string[]> = {
  Dementia: [
    "Offer familiar, comforting dishes and finger foods that can be eaten without fuss.",
    "Keep portions smaller and nourishing, and use colour contrast so the food is easy to see.",
    "Keep mealtimes calm. Prompt gently — do not quiz or shame someone who is unsure whether they have eaten.",
  ],
  COPD: [
    "Offer softer, easy-to-eat meals in smaller portions so eating is less tiring.",
    "Include protein at meals where the care plan allows, and allow extra time.",
    "A nourishing drink between meals can help when a full plate feels too much.",
  ],
  Diabetes: [
    "Follow the client's care plan, GP or dietitian advice. Do not invent a universal carbohydrate or calorie target.",
    "Keep meal timing steady where that is part of the plan, and note what was actually eaten.",
    "If appetite is poor, offer the agreed alternative rather than skipping the meal.",
  ],
  "Diabetes in remission": [
    "Diabetes is recorded as in remission. Follow the care plan and do not invent a diet restriction.",
    "Note what was actually eaten and report poor intake.",
  ],
  Coeliac: [
    "Follow a gluten-free diet at all times and avoid cross-contamination.",
    "Check labels and preparation surfaces before serving.",
  ],
  "Diverticulitis / gastric reflux": [
    "Follow the care plan for fibre, meal size and foods that trigger reflux.",
    "Do not invent a restriction that is not written in the care plan.",
  ],
  "Crohn's with ileostomy": [
    "Follow stoma team fluid and diet guidance. Report dehydration urgently.",
    "Do not invent fluid or diet amounts that are not written down.",
  ],
  Gallstones: [
    "A low-fat diet is recorded. Follow the care plan and avoid inventing extra restrictions.",
  ],
  "End of life": [
    "Offer food and drinks gently and never force them.",
    "Support comfort, familiar choices and hydration as the person wants.",
  ],
  "Heart Disease / High Blood Pressure": [
    "Follow the care plan for salt, fluid and heart-healthy choices. Check labels rather than guessing.",
    "Home-cooked meals make it easier to keep seasoning gentle.",
    "Offer vegetables, fruit and familiar meals the person will actually eat.",
  ],
  "Kidney Disease": [
    "Kidney diets vary widely. Follow the renal dietitian or care plan — do not apply a standard restriction.",
    "Check whether salt, fluid, potassium or phosphate advice applies to this person.",
    "If a recipe uses stock, cheese or processed meat, check it against the individual plan.",
  ],
  "Frailty / Poor Appetite": [
    "Offer small, nourishing portions and seconds if wanted. Fortify familiar foods rather than pushing large plates.",
    "Nourishing drinks, milky puddings and easy snacks can help between meals.",
    "Record what was offered and what was actually eaten.",
  ],
  Recovery: [
    "After illness, offer easy-to-eat meals and regular drinks.",
    "Watch for poor intake, and follow the care plan for extra nourishment.",
    "Leave a fresh drink within reach and check it is still there later.",
  ],
};

export const QUICK_INGREDIENTS = [
  "eggs",
  "chicken",
  "cheese",
  "bread",
  "potato",
  "rice",
  "pasta",
  "tomato",
  "onion",
  "milk",
  "butter",
  "beans",
  "tuna",
  "carrot",
  "banana",
  "oats",
  "apple",
  "mince",
  "jam",
  "yoghurt",
  "grapes",
];
