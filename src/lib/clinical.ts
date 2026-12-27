import { IDDSI_FLUID, IDDSI_FOOD } from "./constants";
import type { ClientProfile } from "./types";

export const IDDSI_UNVERIFIED_LABEL = "IDDSI: Not yet verified — check AxisCare";
export const ALLERGIES_UNVERIFIED_LABEL = "Allergies: Not yet verified — check AxisCare";
export const ALLERGIES_NONE_VERIFIED_LABEL = "No known allergies";

export function isIddsiUnverified(client: Pick<ClientProfile, "iddsiFood" | "iddsiFluid">): boolean {
  return client.iddsiFood == null || client.iddsiFluid == null;
}

export function formatIddsiFood(level: number | null): string {
  if (level == null) return IDDSI_UNVERIFIED_LABEL;
  return IDDSI_FOOD[level] ?? `Level ${level}`;
}

export function formatIddsiFluid(level: number | null): string {
  if (level == null) return IDDSI_UNVERIFIED_LABEL;
  return IDDSI_FLUID[level] ?? `Level ${level}`;
}

export function allergyStatusLabel(
  client: { allergies: readonly string[]; allergiesVerified: boolean },
): string {
  if (!client.allergiesVerified && client.allergies.length === 0) {
    return ALLERGIES_UNVERIFIED_LABEL;
  }
  if (client.allergiesVerified && client.allergies.length === 0) {
    return ALLERGIES_NONE_VERIFIED_LABEL;
  }
  return client.allergies.join(", ");
}

export function needsAllergyVerificationBadge(
  client: Pick<ClientProfile, "allergies" | "allergiesVerified">,
): boolean {
  return !client.allergiesVerified;
}
