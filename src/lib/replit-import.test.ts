import { describe, expect, it } from "vitest";
import { sql } from "./db";
import { importReplitTables, importStatus } from "./replit-import";

describe("replit import", () => {
  it("keeps live clients unchanged and stores Replit clients only in the legacy table", async () => {
    const before = await sql<{ count: string }>("select count(*)::text as count from clients");
    const suffix = crypto.randomUUID();
    const clientId = `replit-test-client-${suffix}`;
    const recipeId = `replit-test-recipe-${suffix}`;
    const dry = await importReplitTables(
      {
        clients: [
          {
            id: clientId,
            name: "Legacy Test",
            allergies: "nuts",
            notes: "unverified",
          },
        ],
        recipes: [
          {
            id: recipeId,
            title: "Legacy soup",
            description: "Test",
            category: "Lunch",
            ingredients: '["stock"]',
            instructions: '["Simmer"]',
            diet_tags: "[]",
          },
        ],
      },
      true,
    );
    expect(dry.clients.wouldInsert).toBe(1);
    expect(dry.recipes.wouldInsert).toBe(1);
    const mid = await sql<{ count: string }>("select count(*)::text as count from clients");
    expect(mid[0]?.count).toBe(before[0]?.count);

    const real = await importReplitTables(
      {
        clients: [{ id: clientId, name: "Legacy Test", allergies: "nuts" }],
        recipes: [{ id: recipeId, title: "Legacy soup", category: "Lunch" }],
      },
      false,
    );
    expect(real.clients.wouldInsert + real.clients.wouldSkip).toBe(1);
    const after = await sql<{ count: string }>("select count(*)::text as count from clients");
    expect(after[0]?.count).toBe(before[0]?.count);
    const legacy = await sql<{ allergies: string }>(
      "select allergies from legacy_replit_clients where replit_source_id = $1",
      [clientId],
    );
    expect(legacy[0]?.allergies).toBe("nuts");
    const live = await sql("select id from clients where id = $1", [clientId]);
    expect(live).toHaveLength(0);

    const again = await importReplitTables(
      {
        clients: [{ id: clientId, name: "Legacy Test", allergies: "nuts" }],
        recipes: [{ id: recipeId, title: "Legacy soup", category: "Lunch" }],
      },
      false,
    );
    expect(again.clients.wouldSkip).toBe(1);
    expect(again.recipes.wouldSkip).toBe(1);
    const status = await importStatus();
    expect(status.counts.clients).toBe(Number(before[0]?.count));
    expect(status.counts.legacy_replit_clients).toBeGreaterThan(0);
  }, 30000);

  it("remaps a clashing recipe id and leaves the existing recipe unchanged", async () => {
    const before = await sql<{ title: string }>("select title from recipes where id = $1", [
      "porridge-honey-banana",
    ]);
    expect(before[0]?.title).toBe("Porridge with Honey and Banana");
    const report = await importReplitTables(
      {
        recipes: [
          {
            id: "porridge-honey-banana",
            title: "Should not replace porridge",
            category: "Breakfast",
          },
        ],
      },
      false,
    );
    expect(report.recipes.idRemaps).toEqual([
      { from: "porridge-honey-banana", to: "replit-recipe-porridge-honey-banana" },
    ]);
    const after = await sql<{ title: string }>("select title from recipes where id = $1", [
      "porridge-honey-banana",
    ]);
    expect(after[0]?.title).toBe("Porridge with Honey and Banana");
    const remapped = await sql<{ title: string; replit_source_id: string }>(
      "select title, replit_source_id from recipes where id = $1",
      ["replit-recipe-porridge-honey-banana"],
    );
    expect(remapped[0]?.title).toBe("Should not replace porridge");
    expect(remapped[0]?.replit_source_id).toBe("porridge-honey-banana");
  }, 30000);
});
