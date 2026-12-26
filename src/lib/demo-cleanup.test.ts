import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KNOWN_SAMPLE_CLIENT_IDS } from "./demo-cleanup";
import { SEED_HALL_OF_FAME } from "./hall-of-fame-seed";
import { SEED_RECIPES } from "./recipes-seed";

const FORBIDDEN_NAMES = [
  "Margaret Hale",
  "Arthur Bennett",
  "Patricia Quinn",
  "James Whitaker",
  "Helen Cartwright",
  "Dorothy Ellis",
];

describe("real-use data", () => {
  it("keeps the 28 care-kitchen recipes and does not seed fake people", () => {
    expect(SEED_RECIPES.length).toBeGreaterThanOrEqual(28);
    const seedSource = readFileSync(new URL("./seed.ts", import.meta.url), "utf8");
    expect(seedSource).not.toMatch(/SEED_CLIENTS|seedSamplePlans/);
    for (const name of FORBIDDEN_NAMES) {
      expect(seedSource).not.toContain(name);
    }
  });

  it("lists the known sample client ids for deployed database cleanup", () => {
    expect(KNOWN_SAMPLE_CLIENT_IDS).toHaveLength(6);
    const migration = readFileSync(new URL("../../migrations/002_real_use.sql", import.meta.url), "utf8");
    for (const id of KNOWN_SAMPLE_CLIENT_IDS) {
      expect(migration).toContain(id);
    }
  });

  it("keeps real team Hall of Fame photos without fictional client stories", () => {
    expect(SEED_HALL_OF_FAME.map((entry) => entry.imagePath)).toEqual([
      "/photos/fruit-crumble.jpg",
      "/photos/chicken-tomato-pepper.jpg",
      "/photos/chocolate-sponge.jpg",
      "/photos/christmas-dinner.jpg",
    ]);
    const stories = SEED_HALL_OF_FAME.map((entry) => entry.story).join(" ");
    for (const name of FORBIDDEN_NAMES) {
      expect(stories).not.toContain(name);
    }
  });
});
