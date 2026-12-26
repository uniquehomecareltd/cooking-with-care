import { parseRecipe } from "@/lib/parse-recipe";
import { listRecipes, saveRecipe } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const recipes = await listRecipes();
  return Response.json(recipes, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseRecipe(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const saved = await saveRecipe(parsed);
  return Response.json(saved, { status: 201 });
}
