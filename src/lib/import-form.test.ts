import { describe, expect, it } from "vitest";
import { cleanDryRunMatches, dataFileSha256, recordDryRunCheck } from "./import-form";
import { POST } from "../app/admin/import-replit/submit/route";

describe("import form", () => {
  it("accepts a real import only after a clean dry run of the same file", async () => {
    const userId = `user-${crypto.randomUUID()}`;
    const hash = dataFileSha256(new TextEncoder().encode('{"tables":{}}'));
    expect(await cleanDryRunMatches(userId, hash)).toBe(false);
    await recordDryRunCheck(userId, hash, false);
    expect(await cleanDryRunMatches(userId, hash)).toBe(false);
    await recordDryRunCheck(userId, hash, true);
    expect(await cleanDryRunMatches(userId, hash)).toBe(true);
    expect(await cleanDryRunMatches(userId, dataFileSha256(new TextEncoder().encode("other")))).toBe(false);
  }, 30000);

  it("rejects a form submit with the wrong token file", async () => {
    const form = new FormData();
    form.set("intent", "dry");
    form.set("tokenFile", new File(["wrong-token\n"], "token.txt", { type: "text/plain" }));
    form.set("dataFile", new File(['{"tables":{}}'], "data.json", { type: "application/json" }));
    const response = await POST(
      new Request("http://local/admin/import-replit/submit", {
        method: "POST",
        body: form,
      }),
    );
    expect(response.status).toBe(401);
    const text = await response.text();
    expect(text).not.toContain("wrong-token");
  }, 30000);
});
