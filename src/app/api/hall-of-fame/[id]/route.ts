import { deleteHallOfFame, getHallOfFame, saveHallOfFame } from "@/lib/queries";
import { requireStaff } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const { id } = await context.params;
  const existing = await getHallOfFame(id);
  if (!existing) return Response.json({ error: "Hall of Fame entry not found" }, { status: 404 });
  const body = (await request.json()) as Record<string, unknown>;
  const title = String(body.title ?? existing.title).trim();
  if (!title) return Response.json({ error: "Please enter a dish name." }, { status: 400 });
  const saved = await saveHallOfFame({
    id,
    recipeId: body.recipeId === undefined ? existing.recipeId : body.recipeId ? String(body.recipeId) : null,
    title,
    cookName: String(body.cookName ?? existing.cookName).trim(),
    story: String(body.story ?? existing.story).trim(),
    imagePath:
      body.imagePath === undefined
        ? existing.imagePath
        : body.imagePath
          ? String(body.imagePath)
          : null,
    imageCredit: String(body.imageCredit ?? existing.imageCredit).trim(),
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
  const existing = await getHallOfFame(id);
  if (!existing) return Response.json({ error: "Hall of Fame entry not found" }, { status: 404 });
  await deleteHallOfFame(id);
  return Response.json({ ok: true });
}
