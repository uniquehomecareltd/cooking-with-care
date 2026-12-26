import {
  CLIENT_ALLERGENS,
  HEALTH_CONDITIONS,
  type ClientAllergen,
  type HealthCondition,
} from "./types";

function parseIddsi(
  value: unknown,
  min: number,
  max: number,
  label: string,
): { value: number | null } | { error: string } {
  if (value == null || value === "" || value === "unverified") return { value: null };
  const level = Number(value);
  if (!Number.isInteger(level) || level < min || level > max) {
    return { error: label };
  }
  return { value: level };
}

export function parseClient(body: Record<string, unknown>):
  | { error: string }
  | {
      id: string | undefined;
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
    } {
  const displayName = String(body.displayName ?? "").trim();
  if (!displayName) return { error: "Please enter a name or initials for this client." };
  const allergies = Array.isArray(body.allergies)
    ? (body.allergies.filter((item) =>
        CLIENT_ALLERGENS.includes(item as ClientAllergen),
      ) as ClientAllergen[])
    : [];
  const conditions = Array.isArray(body.conditions)
    ? (body.conditions.filter((item) =>
        HEALTH_CONDITIONS.includes(item as HealthCondition),
      ) as HealthCondition[])
    : [];
  const food = parseIddsi(body.iddsiFood, 3, 7, "Food texture must be IDDSI Level 3 to 7, or not yet verified.");
  if ("error" in food) return { error: food.error };
  const fluid = parseIddsi(body.iddsiFluid, 0, 4, "Fluid level must be IDDSI Level 0 to 4, or not yet verified.");
  if ("error" in fluid) return { error: fluid.error };
  return {
    id: body.id ? String(body.id) : undefined,
    displayName,
    preferredName: String(body.preferredName ?? "").trim() || displayName,
    town: String(body.town ?? "").trim(),
    allergies,
    allergiesVerified: Boolean(body.allergiesVerified),
    conditions,
    iddsiFood: food.value,
    iddsiFluid: fluid.value,
    saltNotes: String(body.saltNotes ?? "").trim(),
    preferences: String(body.preferences ?? "").trim(),
    carePlanNotes: String(body.carePlanNotes ?? "").trim(),
    kitchenNotes: String(body.kitchenNotes ?? "").trim(),
    hydrationNotes: String(body.hydrationNotes ?? "").trim(),
    eatingMode: String(body.eatingMode ?? "").trim(),
  };
}
