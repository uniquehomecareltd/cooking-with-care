import { describe, expect, it } from "vitest";
import {
  ALLERGIES_NONE_VERIFIED_LABEL,
  ALLERGIES_UNVERIFIED_LABEL,
  IDDSI_UNVERIFIED_LABEL,
  allergyStatusLabel,
  formatIddsiFluid,
  formatIddsiFood,
} from "./clinical";
import { parseClient } from "./parse-client";
import { allergenClash, recipeSafety } from "./safety";
import { SEED_RECIPES } from "./recipes-seed";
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

describe("unverified clinical labels", () => {
  it("never treats empty unverified allergies as no known allergies", () => {
    expect(allergyStatusLabel(testClient())).toBe(ALLERGIES_UNVERIFIED_LABEL);
    expect(allergyStatusLabel(testClient({ allergiesVerified: true }))).toBe(
      ALLERGIES_NONE_VERIFIED_LABEL,
    );
  });

  it("shows the AxisCare IDDSI badge when levels are unverified", () => {
    expect(formatIddsiFood(null)).toBe(IDDSI_UNVERIFIED_LABEL);
    expect(formatIddsiFluid(null)).toBe(IDDSI_UNVERIFIED_LABEL);
  });

  it("defaults new client forms to unverified IDDSI and allergies", () => {
    const parsed = parseClient({ displayName: "EF" });
    expect(parsed).toMatchObject({
      iddsiFood: null,
      iddsiFluid: null,
      allergiesVerified: false,
    });
  });
});

describe("gluten safety", () => {
  it("treats Gluten as a clash with cereals containing gluten", () => {
    expect(allergenClash(["Cereals containing gluten"], ["Gluten"])).toEqual([
      "Cereals containing gluten",
    ]);
  });

  it("warns when IDDSI or allergies are not yet verified", () => {
    const issues = recipeSafety(asRecipe("porridge-honey-banana"), testClient());
    expect(issues.some((issue) => issue.message.includes("Not yet verified"))).toBe(true);
  });
});
