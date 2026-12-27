import { describe, expect, it } from "vitest";
import { sql } from "./db";
import {
  claimRealImport,
  finishRealImport,
  importExpired,
  recordTokenFailure,
  tokenFailuresExceeded,
} from "./import-guard";
import { POST } from "../app/api/admin/import-replit/route";
import { GET } from "../app/api/admin/import-replit/status/route";

describe("import guard", () => {
  it("expires only after 2027-01-03T23:59:59Z", () => {
    expect(importExpired(Date.parse("2027-01-03T23:59:59Z"))).toBe(false);
    expect(importExpired(Date.parse("2027-01-03T23:59:59Z") + 1)).toBe(true);
  });

  it("rejects import calls without the token and writes an audit row", async () => {
    const before = await sql<{ count: string }>("select count(*)::text as count from replit_import_audit");
    const post = await POST(
      new Request("http://local/api/admin/import-replit", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.10" },
        body: JSON.stringify({ tables: {}, dryRun: true }),
      }),
    );
    const status = await GET(new Request("http://local/api/admin/import-replit/status"));
    expect(post.status).toBe(401);
    expect(status.status).toBe(401);
    const after = await sql<{ count: string }>("select count(*)::text as count from replit_import_audit");
    expect(Number(after[0]?.count)).toBe(Number(before[0]?.count) + 2);
  }, 30000);

  it("rate-limits after five failed token attempts in an hour", async () => {
    const ip = `test-${crypto.randomUUID()}`;
    expect(await tokenFailuresExceeded(ip)).toBe(false);
    for (let i = 0; i < 5; i += 1) await recordTokenFailure(ip);
    expect(await tokenFailuresExceeded(ip)).toBe(true);
  }, 30000);

  it("locks a second real import after one successful claim", async () => {
    const first = await claimRealImport();
    expect(first.status).toBe("claimed");
    if (first.status !== "claimed") return;
    await finishRealImport(first.claimId, true);
    const second = await claimRealImport();
    expect(second.status).toBe("completed");
  }, 30000);
});
