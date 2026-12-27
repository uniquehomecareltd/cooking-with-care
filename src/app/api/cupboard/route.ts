import { getClient, setCupboardItem } from "@/lib/queries";
import { itemKey } from "@/lib/shopping";
import { requireStaff } from "@/lib/staff-auth";
import { mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const body = (await request.json()) as {
    clientId?: string;
    weekStart?: string;
    itemKey?: string;
    inCupboard?: boolean;
  };
  const clientId = String(body.clientId ?? "").trim();
  if (!clientId) return Response.json({ error: "Choose a client first." }, { status: 400 });
  const client = await getClient(clientId);
  if (!client || client.id !== clientId) {
    return Response.json({ error: "Client not found" }, { status: 404 });
  }
  const key = itemKey(String(body.itemKey ?? ""));
  if (!key) return Response.json({ error: "Missing shopping item." }, { status: 400 });
  await setCupboardItem(clientId, body.weekStart || mondayOf(), key, Boolean(body.inCupboard));
  return Response.json({ ok: true });
}
