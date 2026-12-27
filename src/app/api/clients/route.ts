import { listClients, saveClient } from "@/lib/queries";
import { parseClient } from "@/lib/parse-client";
import { privateJson, requireStaff } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const clients = await listClients();
  return privateJson(clients);
}

export async function POST(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseClient(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const saved = await saveClient(parsed);
  return privateJson(saved, 201);
}
