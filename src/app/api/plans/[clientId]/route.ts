import {
  getClient,
  listPlanItems,
  listRecipes,
  setPlanItem,
  shoppingForRecipes,
} from "@/lib/queries";
import { recipeSafety } from "@/lib/safety";
import { MEAL_SLOTS, type MealSlot } from "@/lib/types";
import { privateJson, requireStaff } from "@/lib/staff-auth";
import { mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ clientId: string }> },
) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const { clientId } = await context.params;
  const client = await getClient(clientId);
  if (!client) return Response.json({ error: "Client not found" }, { status: 404 });
  const url = new URL(request.url);
  const weekStart = url.searchParams.get("week") || mondayOf();
  const [items, recipes] = await Promise.all([listPlanItems(clientId, weekStart), listRecipes()]);
  const warnings = items.flatMap((item) => {
    const recipe = recipes.find((entry) => entry.id === item.recipeId);
    if (!recipe) return [];
    return recipeSafety(recipe, client).map((issue) => ({ ...issue, recipeId: recipe.id, slot: item.slot, dayOfWeek: item.dayOfWeek }));
  });
  const shopping = await shoppingForRecipes(
    clientId,
    weekStart,
    items.map((item) => item.recipeId),
  );
  return privateJson({ client, weekStart, items, recipes, warnings, shopping });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ clientId: string }> },
) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const { clientId } = await context.params;
  const client = await getClient(clientId);
  if (!client) return Response.json({ error: "Client not found" }, { status: 404 });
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
  await setPlanItem(clientId, weekStart, dayOfWeek, slot, body.recipeId ?? null);
  return GET(request, context);
}
