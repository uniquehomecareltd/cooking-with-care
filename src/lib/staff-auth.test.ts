import { afterEach, describe, expect, it } from "vitest";
import { GET } from "../app/api/clients/route";
import { PUT } from "../app/api/cupboard/route";
import { staffPersonAllowed } from "./staff-auth";

const previousAppId = process.env.CURSOR_APP_ID;

afterEach(() => {
  if (previousAppId === undefined) delete process.env.CURSOR_APP_ID;
  else process.env.CURSOR_APP_ID = previousAppId;
});

describe("staff API identity", () => {
  it("lets any signed-in person use staff features, including a carer who is not the owner", () => {
    expect(staffPersonAllowed({ kind: "person" })).toBe(true);
    expect(staffPersonAllowed({ kind: "key" })).toBe(false);
  });

  it("lets the local signed-in viewer read clients", async () => {
    const clients = await GET(new Request("http://local/api/clients"));
    expect(clients.status).toBe(200);
  }, 30000);

  it("refuses client and cupboard calls that have no signed-in viewer", async () => {
    process.env.CURSOR_APP_ID = "test-app";
    const clients = await GET(new Request("http://local/api/clients"));
    const cupboard = await PUT(
      new Request("http://local/api/cupboard", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId: "missing", itemKey: "milk", inCupboard: true }),
      }),
    );
    expect(clients.status).toBe(401);
    expect(cupboard.status).toBe(401);
  });
});
