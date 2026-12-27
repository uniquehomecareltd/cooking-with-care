import {
  addFamilyNote,
  deleteFamilyNote,
  getClientByToken,
  getFamilyNote,
  listFamilyNotes,
  listFamilyPicks,
  listRecipes,
  setFamilyPick,
  shoppingForRecipes,
  updateFamilyNote,
} from "@/lib/queries";
import { hasBlockingIssue, recipeSafety, recipeScoreForClient } from "@/lib/safety";
import { MEAL_SLOTS, type MealSlot } from "@/lib/types";
import { mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const client = await getClientByToken(token);
  if (!client) return Response.json({ error: "This family link is not valid." }, { status: 404 });
  const url = new URL(request.url);
  const weekStart = url.searchParams.get("week") || mondayOf();
  const [recipes, picks, notes] = await Promise.all([
    listRecipes(),
    listFamilyPicks(client.id, weekStart),
    listFamilyNotes(client.id, weekStart),
  ]);
  const suitable = recipes
    .map((recipe) => ({
      recipe,
      issues: recipeSafety(recipe, client),
      score: recipeScoreForClient(recipe, client),
    }))
    .sort((a, b) => b.score - a.score);
  const shopping = await shoppingForRecipes(
    client.id,
    weekStart,
    picks.map((pick) => pick.recipeId),
  );
  return Response.json(
    {
      client: {
        preferredName: client.preferredName,
        displayName: client.displayName,
        saltNotes: client.saltNotes,
        allergies: client.allergies,
        allergiesVerified: client.allergiesVerified,
        conditions: client.conditions,
        iddsiFood: client.iddsiFood,
        iddsiFluid: client.iddsiFluid,
        preferences: client.preferences,
      },
      weekStart,
      recipes: suitable,
      picks,
      notes,
      shopping,
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const client = await getClientByToken(token);
  if (!client) return Response.json({ error: "This family link is not valid." }, { status: 404 });
  const body = (await request.json()) as {
    weekStart?: string;
    dayOfWeek?: number;
    slot?: string;
    recipeId?: string | null;
  };
  const weekStart = body.weekStart || mondayOf();
  const dayOfWeek = Number(body.dayOfWeek);
  const slot = body.slot as MealSlot;
  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    return Response.json({ error: "Choose a day from Monday to Sunday." }, { status: 400 });
  }
  if (!MEAL_SLOTS.includes(slot)) {
    return Response.json({ error: "Choose a meal slot." }, { status: 400 });
  }
  if (body.recipeId) {
    const recipes = await listRecipes();
    const recipe = recipes.find((entry) => entry.id === body.recipeId);
    if (!recipe) return Response.json({ error: "Recipe not found." }, { status: 404 });
    if (hasBlockingIssue(recipeSafety(recipe, client))) {
      return Response.json(
        { error: "This meal is not suitable for the recorded allergies or texture plan." },
        { status: 400 },
      );
    }
  }
  await setFamilyPick(client.id, weekStart, dayOfWeek, slot, body.recipeId ?? null);
  return GET(request, context);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const client = await getClientByToken(token);
  if (!client) return Response.json({ error: "This family link is not valid." }, { status: 404 });
  const body = (await request.json()) as { weekStart?: string; note?: string };
  const note = String(body.note ?? "").trim();
  if (note.length < 2) return Response.json({ error: "Please write a short note." }, { status: 400 });
  if (note.length > 500) return Response.json({ error: "Please keep the note under 500 characters." }, { status: 400 });
  const weekStart = body.weekStart || mondayOf();
  await addFamilyNote(client.id, weekStart, note);
  return GET(request, context);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const client = await getClientByToken(token);
  if (!client) return Response.json({ error: "This family link is not valid." }, { status: 404 });
  const body = (await request.json()) as { id?: string; note?: string };
  const existing = body.id ? await getFamilyNote(body.id) : null;
  if (!existing || existing.clientId !== client.id) {
    return Response.json({ error: "Note not found." }, { status: 404 });
  }
  const note = String(body.note ?? "").trim();
  if (note.length < 2) return Response.json({ error: "Please write a short note." }, { status: 400 });
  if (note.length > 500) return Response.json({ error: "Please keep the note under 500 characters." }, { status: 400 });
  await updateFamilyNote(existing.id, note);
  return GET(request, context);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const client = await getClientByToken(token);
  if (!client) return Response.json({ error: "This family link is not valid." }, { status: 404 });
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "";
  const existing = id ? await getFamilyNote(id) : null;
  if (!existing || existing.clientId !== client.id) {
    return Response.json({ error: "Note not found." }, { status: 404 });
  }
  await deleteFamilyNote(existing.id);
  return GET(request, context);
}
