import { listHallOfFame, saveHallOfFame } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await listHallOfFame();
  return Response.json(entries, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const title = String(body.title ?? "").trim();
  if (!title) return Response.json({ error: "Please enter a dish name." }, { status: 400 });
  const saved = await saveHallOfFame({
    recipeId: body.recipeId ? String(body.recipeId) : null,
    title,
    cookName: String(body.cookName ?? "").trim(),
    story: String(body.story ?? "").trim(),
    imagePath: body.imagePath ? String(body.imagePath) : null,
    imageCredit: String(body.imageCredit ?? "").trim(),
  });
  return Response.json(saved, { status: 201 });
}
