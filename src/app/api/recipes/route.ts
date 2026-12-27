import { parseRecipe } from "@/lib/parse-recipe";
import { listRecipes, saveRecipe } from "@/lib/queries";
import { privateJson, requireStaff } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const recipes = await listRecipes();
  return privateJson(recipes);
}

export async function POST(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseRecipe(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }
  const saved = await saveRecipe(parsed);
  return privateJson(saved, 201);
}
