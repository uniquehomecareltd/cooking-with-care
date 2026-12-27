import {
  HEALTH_CONDITIONS,
  UK_ALLERGENS,
  type HealthCondition,
  type UkAllergen,
} from "./types";

export function parseClient(body: Record<string, unknown>) {
  const displayName = String(body.displayName ?? "").trim();
  if (!displayName) return { error: "Please enter a name or initials for this client." };
  const allergies = Array.isArray(body.allergies)
    ? (body.allergies.filter((item) => UK_ALLERGENS.includes(item as UkAllergen)) as UkAllergen[])
    : [];
  const conditions = Array.isArray(body.conditions)
    ? (body.conditions.filter((item) =>
        HEALTH_CONDITIONS.includes(item as HealthCondition),
      ) as HealthCondition[])
    : [];
  const iddsiFood = Number(body.iddsiFood ?? 7);
  const iddsiFluid = Number(body.iddsiFluid ?? 0);
  if (iddsiFood < 3 || iddsiFood > 7) return { error: "Food texture must be IDDSI Level 3 to 7." };
  if (iddsiFluid < 0 || iddsiFluid > 4) return { error: "Fluid level must be IDDSI Level 0 to 4." };
  return {
    id: body.id ? String(body.id) : undefined,
    displayName,
    preferredName: String(body.preferredName ?? "").trim() || displayName,
    town: String(body.town ?? "").trim(),
    allergies,
    conditions,
    iddsiFood,
    iddsiFluid,
    saltNotes: String(body.saltNotes ?? "").trim(),
    preferences: String(body.preferences ?? "").trim(),
    carePlanNotes: String(body.carePlanNotes ?? "").trim(),
    kitchenNotes: String(body.kitchenNotes ?? "").trim(),
    hydrationNotes: String(body.hydrationNotes ?? "").trim(),
    eatingMode: String(body.eatingMode ?? "").trim(),
  };
}
