import { parseRecipe } from "@/lib/parse-recipe";
import { getRecipe, saveRecipe, setFavourite } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const recipe = await getRecipe(id);
  if (!recipe) return Response.json({ error: "Recipe not found" }, { status: 404 });
  return Response.json(recipe, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const existing = await getRecipe(id);
  if (!existing) return Response.json({ error: "Recipe not found" }, { status: 404 });
  const body = (await request.json()) as Record<string, unknown>;
  if (typeof body.isFavourite === "boolean" && Object.keys(body).length === 1) {
    await setFavourite(id, body.isFavourite);
    return Response.json({ ...existing, isFavourite: body.isFavourite });
  }
  const parsed = parseRecipe({ ...existing, ...body, id });
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const saved = await saveRecipe(parsed, id);
  return Response.json(saved);
}
