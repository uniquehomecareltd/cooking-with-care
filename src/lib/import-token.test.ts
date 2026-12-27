import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { IMPORT_TOKEN_SHA256, importTokenAllowed } from "./import-token";

describe("import token", () => {
  it("rejects a missing or wrong token", () => {
    expect(importTokenAllowed(null)).toBe(false);
    expect(importTokenAllowed("wrong-token")).toBe(false);
  });

  it("accepts only a token whose sha256 matches the configured hash", () => {
    const sample = "example-token";
    const digest = createHash("sha256").update(sample).digest("hex");
    expect(digest).not.toBe(IMPORT_TOKEN_SHA256);
    expect(importTokenAllowed(sample)).toBe(false);
  });
});
