import { notFound } from "next/navigation";
import { FamilyView } from "@/components/FamilyView";
import {
  getClientByToken,
  listFamilyNotes,
  listFamilyPicks,
  listRecipes,
  shoppingForRecipes,
} from "@/lib/queries";
import { recipeSafety, recipeScoreForClient } from "@/lib/safety";
import { mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export default async function FamilyClientPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const client = await getClientByToken(token);
  if (!client) notFound();
  const weekStart = mondayOf();
  const [recipes, picks, notes] = await Promise.all([
    listRecipes(),
    listFamilyPicks(client.id, weekStart),
    listFamilyNotes(client.id, weekStart),
  ]);
  const shopping = await shoppingForRecipes(
    client.id,
    weekStart,
    picks.map((pick) => pick.recipeId),
  );
  return (
    <FamilyView
      token={token}
      clientId={client.id}
      initial={{
        client: {
          preferredName: client.preferredName,
          displayName: client.displayName,
          allergies: client.allergies,
          allergiesVerified: client.allergiesVerified,
          conditions: client.conditions,
          iddsiFood: client.iddsiFood,
          iddsiFluid: client.iddsiFluid,
          saltNotes: client.saltNotes,
          preferences: client.preferences,
        },
        weekStart,
        recipes: recipes
          .map((recipe) => ({
            recipe,
            issues: recipeSafety(recipe, client),
            score: recipeScoreForClient(recipe, client),
          }))
          .sort((a, b) => b.score - a.score),
        picks,
        notes,
        shopping,
      }}
    />
  );
}
