import { requireIdentity } from "../../cursor/identity";

export function staffPersonAllowed(identity: { kind: string }): boolean {
  return identity.kind === "person";
}

export async function requireStaff(request: Request): Promise<Response | null> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!staffPersonAllowed(identity)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export function privateJson(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}
