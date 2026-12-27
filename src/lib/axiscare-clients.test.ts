import { describe, expect, it } from "vitest";
import { AXISCARE_CLIENTS, pendingAxisCareImports } from "./axiscare-clients";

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
    expect(scott.allergiesVerified).toBe(false);
    expect(scott.iddsiFood).toBeNull();
    expect(scott.iddsiFluid).toBeNull();

    const paul = AXISCARE_CLIENTS.find((client) => client.displayName === "Paul O'Sullivan")!;
    expect(paul.saltNotes).toMatch(/dysphagia/);
    expect(paul.iddsiFood).toBeNull();

    const dorothy = AXISCARE_CLIENTS.find((client) => client.displayName === "Dorothy Smith")!;
    expect(dorothy.conditions).toEqual(["Diabetes"]);
    expect(dorothy.saltNotes).toMatch(/swallowing risk/);

    for (const client of AXISCARE_CLIENTS) {
      expect(client.iddsiFood).toBeNull();
      expect(client.iddsiFluid).toBeNull();
      expect(client.allergiesVerified).toBe(false);
    }
  });

  it("does not include dates of birth, addresses, phones, or unrelated diagnoses", () => {
    const blob = JSON.stringify(AXISCARE_CLIENTS).toLowerCase();
    for (const term of FORBIDDEN) {
      expect(blob).not.toContain(term.toLowerCase());
    }
    expect(AXISCARE_CLIENTS.find((client) => client.displayName === "Lesley Davies")?.town).toBe(
      "Garstang",
    );
  });

  it("is idempotent and skips clients that already have an AxisCare id", () => {
    expect(pendingAxisCareImports([])).toHaveLength(29);
    expect(pendingAxisCareImports(AXISCARE_CLIENTS.map((client) => client.axiscareId))).toHaveLength(0);
    expect(pendingAxisCareImports(["17", "22"])).toHaveLength(27);
  });
});
