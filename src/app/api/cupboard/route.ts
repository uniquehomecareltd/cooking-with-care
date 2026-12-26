import { getClient, setCupboardItem } from "@/lib/queries";
import { itemKey } from "@/lib/shopping";
import { mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const body = (await request.json()) as {
    clientId?: string;
    weekStart?: string;
    itemKey?: string;
    inCupboard?: boolean;
  };
  const clientId = String(body.clientId ?? "");
  const client = await getClient(clientId);
  if (!client) return Response.json({ error: "Client not found" }, { status: 404 });
  const key = itemKey(String(body.itemKey ?? ""));
  if (!key) return Response.json({ error: "Missing shopping item." }, { status: 400 });
  await setCupboardItem(clientId, body.weekStart || mondayOf(), key, Boolean(body.inCupboard));
  return Response.json({ ok: true });
}
