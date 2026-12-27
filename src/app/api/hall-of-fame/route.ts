import { listHallOfFame, saveHallOfFame } from "@/lib/queries";
import { privateJson, requireStaff } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const entries = await listHallOfFame();
  return privateJson(entries);
}

export async function POST(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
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
  return privateJson(saved, 201);
}
