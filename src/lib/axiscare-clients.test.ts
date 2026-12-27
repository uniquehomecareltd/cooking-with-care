import { describe, expect, it } from "vitest";
import {
  AXISCARE_CLIENTS,
  PREVIOUS_AXISCARE_DIETARY,
  dietaryUpdatesIfUnchanged,
  pendingAxisCareImports,
} from "./axiscare-clients";

const FORBIDDEN = [
  "date of birth",
  "dob",
  "phone",
  "address",
  "Marshaw",
  "medication",
  "On Call",
];

describe("AxisCare client import", () => {
  it("imports all 29 real active clients and excludes the On Call placeholder", () => {
    expect(AXISCARE_CLIENTS).toHaveLength(29);
    expect(AXISCARE_CLIENTS.some((client) => client.axiscareId === "54")).toBe(false);
    expect(new Set(AXISCARE_CLIENTS.map((client) => client.axiscareId)).size).toBe(29);
  });

  it("keeps both Laurie Smith records distinct by town and label", () => {
    const lauries = AXISCARE_CLIENTS.filter((client) => client.displayName.includes("Laurie Smith"));
    expect(lauries).toHaveLength(2);
    expect(lauries.map((client) => `${client.axiscareId}:${client.displayName}:${client.town}`).sort()).toEqual([
      "6:Laurie Smith (Access to Work):Preston",
      "7:Laurie Smith:Caton",
    ]);
  });

  it("carries only verified food flags and leaves IDDSI unverified", () => {
    const scott = AXISCARE_CLIENTS.find((client) => client.displayName === "Margaret Scott")!;
    expect(scott.allergies).toEqual(["Gluten"]);
    expect(scott.allergiesVerified).toBe(true);
    expect(scott.iddsiFood).toBeNull();
    expect(scott.iddsiFluid).toBeNull();

    const paul = AXISCARE_CLIENTS.find((client) => client.displayName === "Paul O'Sullivan")!;
    expect(paul.saltNotes).toMatch(/dysphagia/i);
    expect(paul.iddsiFood).toBeNull();

    const dorothy = AXISCARE_CLIENTS.find((client) => client.displayName === "Dorothy Smith")!;
    expect(dorothy.conditions).toEqual(["Diabetes"]);
    expect(dorothy.saltNotes).toMatch(/swallowing risk/);

    for (const client of AXISCARE_CLIENTS) {
      expect(client.iddsiFood).toBeNull();
      expect(client.iddsiFluid).toBeNull();
      if (client.displayName !== "Pattie Bennett" && client.displayName !== "Margaret Scott") {
        expect(client.allergiesVerified).toBe(false);
      } else {
        expect(client.allergiesVerified).toBe(true);
        expect(client.allergies).toEqual(["Gluten"]);
      }
    }
  });

  it("applies verified dietary updates for Pattie, Pat, Jean and Paul", () => {
    const pattie = AXISCARE_CLIENTS.find((client) => client.displayName === "Pattie Bennett")!;
    expect(pattie.allergies).toEqual(["Gluten"]);
    expect(pattie.allergiesVerified).toBe(true);
    expect(pattie.carePlanNotes.toLowerCase()).not.toContain("coeliac");
    expect(pattie.preferences).toMatch(/gluten-free/i);

    const pat = AXISCARE_CLIENTS.find((client) => client.displayName === "Pat Barton")!;
    expect(pat.carePlanNotes).toMatch(/soft, low-residue, low-fat diet; avoid onions/i);

    const jean = AXISCARE_CLIENTS.find((client) => client.displayName === "Jean Bampton")!;
    expect(jean.saltNotes).toMatch(/swallowing and comfort plan/i);
    expect(jean.saltNotes).toMatch(/5 Dec care note recorded struggling to swallow/i);

    const paul = AXISCARE_CLIENTS.find((client) => client.displayName === "Paul O'Sullivan")!;
    expect(paul.saltNotes).toMatch(/cut food into manageable pieces/i);
    expect(paul.saltNotes).toMatch(/do not speak/i);
    expect(paul.allergiesVerified).toBe(false);

    const dorothy = AXISCARE_CLIENTS.find((client) => client.displayName === "Dorothy Smith")!;
    expect(dorothy.saltNotes).toMatch(/swallowing risk/i);
    expect(dorothy.kitchenNotes).toMatch(/Avoid grapefruit \(medicine interaction\)/);

    const scott = AXISCARE_CLIENTS.find((client) => client.displayName === "Margaret Scott")!;
    expect(scott.allergies).toEqual(["Gluten"]);
    expect(scott.saltNotes).toMatch(/SALT referral/);
    expect(scott.allergiesVerified).toBe(true);
  });

  it("does not overwrite staff edits when applying verified dietary updates", () => {
    const unchanged = dietaryUpdatesIfUnchanged(PREVIOUS_AXISCARE_DIETARY["47"], "47");
    expect(unchanged.preferences).toMatch(/fish, chicken/i);
    expect(unchanged.saltNotes).toMatch(/difficulty swallowing/i);

    const edited = dietaryUpdatesIfUnchanged(
      {
        allergies: ["Milk"],
        allergiesVerified: true,
        saltNotes: "Staff checked texture.",
        preferences: "Staff recorded a different preference.",
        carePlanNotes: "Staff note",
        kitchenNotes: "Staff kitchen note",
        hydrationNotes: "Staff hydration note",
        conditions: ["Recovery"],
      },
      "47",
    );
    expect(edited).toEqual({});
  });

  it("does not include dates of birth, addresses, phones, or unrelated diagnoses", () => {
    const blob = JSON.stringify(AXISCARE_CLIENTS).toLowerCase();
    for (const term of [...FORBIDDEN, "amlodipine", "perindopril", "spironolactone", "nitrofurantoin", "ensure"]) {
      expect(blob).not.toContain(term.toLowerCase());
    }
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Dorothy Smith")?.kitchenNotes).toMatch(
      /Avoid grapefruit \(medicine interaction\)/,
    );
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Mark Jolly")?.kitchenNotes).toMatch(
      /30–60 minutes before food/,
    );
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Margot Churchill")?.carePlanNotes).toMatch(
      /Penicillin allergy \(medicine, not food\)/,
    );
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Lesley Davies")?.town).toBe(
      "Garstang",
    );
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Sandra & Brian Riley")?.carePlanNotes).toBe(
      "No care plan set up in AxisCare yet",
    );
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Ray Rogers")?.carePlanNotes).toContain(
      "No care plan set up in AxisCare yet",
    );
  });

  it("is idempotent and skips clients that already have an AxisCare id", () => {
    expect(pendingAxisCareImports([])).toHaveLength(29);
    expect(pendingAxisCareImports(AXISCARE_CLIENTS.map((client) => client.axiscareId))).toHaveLength(0);
    expect(pendingAxisCareImports(["17", "22"])).toHaveLength(27);
  });
});
