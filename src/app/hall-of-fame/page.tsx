import { HallOfFameBoard } from "@/components/HallOfFameBoard";
import { StaffShell } from "@/components/StaffShell";
import { listHallOfFame, listRecipes } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HallOfFamePage() {
  const [entries, recipes] = await Promise.all([listHallOfFame(), listRecipes()]);

  return (
    <StaffShell>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Unique Homecare team</p>
      <h1 className="mt-1 text-3xl">Carer Kitchen Hall of Fame</h1>
      <p className="mt-2 max-w-3xl text-[var(--muted)]">
        Real Cooking with Care dishes and photos from the Unique Homecare team. Add, edit or remove
        entries as the team cooks new meals.
      </p>
      <div className="mt-5">
        <HallOfFameBoard initialEntries={entries} recipes={recipes} />
      </div>
    </StaffShell>
  );
}
