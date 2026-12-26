import { parseClient } from "@/lib/parse-client";
import { deleteClient, getClient, saveClient, setClientArchived } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const client = await getClient(id);
  if (!client) return Response.json({ error: "Client not found" }, { status: 404 });
  return Response.json(client, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const existing = await getClient(id);
  if (!existing) return Response.json({ error: "Client not found" }, { status: 404 });
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseClient({ ...existing, ...body, id });
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const saved = await saveClient({ ...parsed, id });
  if (typeof body.archived === "boolean") {
    const archived = await setClientArchived(id, body.archived);
    return Response.json(archived);
  }
  return Response.json(saved);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const existing = await getClient(id);
  if (!existing) return Response.json({ error: "Client not found" }, { status: 404 });
  await deleteClient(id);
  return Response.json({ ok: true });
}
