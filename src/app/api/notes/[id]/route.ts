import { deleteNourishmentLog, getNourishmentLog, saveNourishmentLog } from "@/lib/queries";
import { requireStaff } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const { id } = await context.params;
  const existing = await getNourishmentLog(id);
  if (!existing) return Response.json({ error: "Note not found" }, { status: 404 });
  const body = (await request.json()) as Record<string, unknown>;
  const saved = await saveNourishmentLog({
    id,
    clientId: existing.clientId,
    loggedOn: String(body.loggedOn ?? existing.loggedOn),
    mealSlot: String(body.mealSlot ?? existing.mealSlot),
    textureNotes: String(body.textureNotes ?? existing.textureNotes),
    amountEaten: String(body.amountEaten ?? existing.amountEaten),
    drinksNotes: String(body.drinksNotes ?? existing.drinksNotes),
    notes: String(body.notes ?? existing.notes),
  });
  return Response.json(saved);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const { id } = await context.params;
  const existing = await getNourishmentLog(id);
  if (!existing) return Response.json({ error: "Note not found" }, { status: 404 });
  await deleteNourishmentLog(id);
  return Response.json({ ok: true });
}
