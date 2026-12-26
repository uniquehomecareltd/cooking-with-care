import { listClients, saveClient } from "@/lib/queries";
import { parseClient } from "@/lib/parse-client";

export const dynamic = "force-dynamic";

export async function GET() {
  const clients = await listClients();
  return Response.json(clients, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseClient(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const saved = await saveClient(parsed);
  return Response.json(saved, { status: 201 });
}
