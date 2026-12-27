import { describe, expect, it } from "vitest";
import {
  ALLERGIES_NONE_VERIFIED_LABEL,
  ALLERGIES_UNVERIFIED_LABEL,
  IDDSI_NONE_LABEL,
  IDDSI_SWALLOWING_LABEL,
  allergyStatusLabel,
  formatIddsiFluid,
  formatIddsiFood,
  iddsiBadgeLabel,
} from "./clinical";
import { parseClient } from "./parse-client";
import { allergenClash, recipeSafety } from "./safety";
import { SEED_RECIPES } from "./recipes-seed";
import { AXISCARE_CLIENTS } from "./axiscare-clients";
import type { ClientProfile, Recipe } from "./types";

function testClient(overrides: Partial<ClientProfile> = {}): ClientProfile {
  return {
    id: "client-test",
    shareToken: "testtoken",
    displayName: "AB",
    preferredName: "AB",
    town: "",
    allergies: [],
    allergiesVerified: false,
    conditions: [],
    iddsiFood: null,
    iddsiFluid: null,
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

function asRecipe(id: string): Recipe {
  const recipe = SEED_RECIPES.find((item) => item.id === id);
  if (!recipe) throw new Error(id);
  return { ...recipe, isSeed: true, isFavourite: false };
}

describe("clinical badge wording", () => {
  it("never treats empty unverified allergies as no known allergies", () => {
    expect(allergyStatusLabel(testClient())).toBe(ALLERGIES_UNVERIFIED_LABEL);
    expect(ALLERGIES_UNVERIFIED_LABEL).toBe("Allergies not recorded — confirm with client/family");
    expect(allergyStatusLabel(testClient({ allergiesVerified: true }))).toBe(
      ALLERGIES_NONE_VERIFIED_LABEL,
    );
  });

  it("uses the swallowing badge or the neutral no-texture badge, never Level 7", () => {
    expect(iddsiBadgeLabel(testClient({ displayName: "Paul O'Sullivan" }))).toBe(IDDSI_SWALLOWING_LABEL);
    expect(iddsiBadgeLabel(testClient({ displayName: "Harold Corless" }))).toBe(IDDSI_NONE_LABEL);
    expect(formatIddsiFood(null, testClient({ displayName: "Harold Corless" }))).toBe(IDDSI_NONE_LABEL);
    expect(formatIddsiFluid(null, testClient({ displayName: "Harold Corless" }))).not.toMatch(/Level 7|normal diet/i);
  });

  it("defaults new client forms to no IDDSI level and unverified allergies", () => {
    const parsed = parseClient({ displayName: "EF" });
    expect(parsed).toMatchObject({
      iddsiFood: null,
      iddsiFluid: null,
      allergiesVerified: false,
    });
  });

  it("keeps every imported client without a default IDDSI level", () => {
    for (const client of AXISCARE_CLIENTS) {
      expect(client.iddsiFood).toBeNull();
      expect(client.iddsiFluid).toBeNull();
    }
  });
});

describe("gluten safety", () => {
  it("treats Gluten as a clash with cereals containing gluten", () => {
    expect(allergenClash(["Cereals containing gluten"], ["Gluten"])).toEqual([
      "Cereals containing gluten",
    ]);
  });

  it("warns when allergies are not recorded", () => {
    const issues = recipeSafety(asRecipe("porridge-honey-banana"), testClient());
    expect(issues.some((issue) => issue.message.includes("Allergies not recorded"))).toBe(true);
  });
});
