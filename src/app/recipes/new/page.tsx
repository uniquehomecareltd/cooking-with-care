import { RecipeForm } from "@/components/RecipeForm";
import { StaffShell } from "@/components/StaffShell";

export default function NewRecipePage() {
  return (
    <StaffShell>
      <h1 className="mb-4 text-3xl">Add a recipe</h1>
      <RecipeForm />
    </StaffShell>
  );
}
