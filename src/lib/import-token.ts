import { createHash, timingSafeEqual } from "node:crypto";

export const IMPORT_TOKEN_SHA256 =
  "e5854dd558ed51c662429f914e32ca065fdd22f91257083864bace98d765826e";

export function importTokenAllowed(header: string | null): boolean {
  if (!header) return false;
  const digest = createHash("sha256").update(header).digest();
  const expected = Buffer.from(IMPORT_TOKEN_SHA256, "hex");
  return digest.length === expected.length && timingSafeEqual(digest, expected);
}
