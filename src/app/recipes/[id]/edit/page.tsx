import { notFound } from "next/navigation";
import { RecipeForm } from "@/components/RecipeForm";
import { StaffShell } from "@/components/StaffShell";
import { getRecipe } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) notFound();
  return (
    <StaffShell>
      <h1 className="mb-4 text-3xl">Edit {recipe.title}</h1>
      <RecipeForm recipe={recipe} />
    </StaffShell>
  );
}
