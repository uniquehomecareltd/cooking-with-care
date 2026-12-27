import { getClient, listNourishmentLogs, saveNourishmentLog } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const clientId = url.searchParams.get("clientId") ?? undefined;
  const logs = await listNourishmentLogs(clientId);
  return Response.json(logs, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const clientId = String(body.clientId ?? "");
  const client = await getClient(clientId);
  if (!client) return Response.json({ error: "Choose a client first." }, { status: 400 });
  const textureNotes = String(body.textureNotes ?? "").trim();
  const amountEaten = String(body.amountEaten ?? "").trim();
  const drinksNotes = String(body.drinksNotes ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  if (!textureNotes && !amountEaten && !drinksNotes && !notes) {
    return Response.json({ error: "Add a texture, intake, drink or care note." }, { status: 400 });
  }
  const saved = await saveNourishmentLog({
    clientId,
    loggedOn: String(body.loggedOn ?? "").trim() || new Date().toISOString().slice(0, 10),
    mealSlot: String(body.mealSlot ?? "").trim(),
    textureNotes,
    amountEaten,
    drinksNotes,
    notes,
  });
  return Response.json(saved, { status: 201 });
}
