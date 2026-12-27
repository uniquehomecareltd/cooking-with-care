import { IDDSI_FLUID, IDDSI_FOOD } from "./constants";
import type { ClientProfile } from "./types";

export const IDDSI_SWALLOWING_LABEL =
  "No SALT texture level on file — follow swallowing notes; ask GP for SALT referral";
export const IDDSI_NONE_LABEL = "No texture level prescribed";
export const ALLERGIES_UNVERIFIED_LABEL = "Allergies not recorded — confirm with client/family";
export const ALLERGIES_NONE_VERIFIED_LABEL = "No known allergies";
export const AXISCARE_CHECKED_NOTE = "Checked in AxisCare 26 Dec 2026";
export const IDDSI_EXPLAINER =
  "IDDSI = International Dysphagia Diet Standardisation Initiative. Speech & Language Therapists use it to set food texture (Levels 3–7) and drink thickness (Levels 0–4) for people with swallowing difficulties. Only fill this in from a SALT assessment.";

export const SWALLOWING_FLAG_NAMES = [
  "Paul O'Sullivan",
  "Dorothy Smith",
  "Pattie Bennett",
  "Peggie Duerden",
  "Sandra & Brian Riley",
  "Jean Bampton",
  "Margaret Scott",
] as const;

export function hasSwallowingFlag(client: Pick<ClientProfile, "displayName">): boolean {
  return (SWALLOWING_FLAG_NAMES as readonly string[]).includes(client.displayName);
}

export function isIddsiUnverified(client: Pick<ClientProfile, "iddsiFood" | "iddsiFluid">): boolean {
  return client.iddsiFood == null || client.iddsiFluid == null;
}

export function iddsiBadgeLabel(
  client: Pick<ClientProfile, "displayName" | "iddsiFood" | "iddsiFluid"> & { saltNotes?: string },
): string {
  return hasSwallowingFlag(client) ? IDDSI_SWALLOWING_LABEL : IDDSI_NONE_LABEL;
}

export function formatIddsiFood(
  level: number | null,
  client?: Pick<ClientProfile, "displayName"> & { saltNotes?: string },
): string {
  if (level == null) return client ? iddsiBadgeLabel({ ...client, iddsiFood: null, iddsiFluid: null }) : IDDSI_NONE_LABEL;
  return IDDSI_FOOD[level] ?? `Level ${level}`;
}

export function formatIddsiFluid(
  level: number | null,
  client?: Pick<ClientProfile, "displayName"> & { saltNotes?: string },
): string {
  if (level == null) return client ? iddsiBadgeLabel({ ...client, iddsiFood: null, iddsiFluid: null }) : IDDSI_NONE_LABEL;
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
