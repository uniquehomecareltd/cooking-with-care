import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { StaffShell } from "@/components/StaffShell";
import { SLOT_LABELS } from "@/lib/constants";
import { getClient, listPlanItems, listRecipes } from "@/lib/queries";
import { recipeSafety } from "@/lib/safety";
import { DAYS, MEAL_SLOTS } from "@/lib/types";
import { formatWeekLabel, mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export default async function PrintMenuPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const client = await getClient(clientId);
  if (!client) notFound();
  const weekStart = mondayOf();
  const [items, recipes] = await Promise.all([listPlanItems(clientId, weekStart), listRecipes()]);
  return (
    <StaffShell>
      <div className="family-view">
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Cooking with Care</p>
        <h1>{client.preferredName}&apos;s weekly menu</h1>
        <p>{formatWeekLabel(weekStart)}</p>
        <p className="mt-2 text-base">
          Sample menu for training. Check allergies, IDDSI texture and the care plan before serving.
        </p>
        <PrintButton />
        <div className="mt-5 space-y-4">
          {DAYS.map((day, dayOfWeek) => (
            <section key={day} className="card p-5">
              <h2>{day}</h2>
              <ul className="mt-2 space-y-2">
                {MEAL_SLOTS.map((slot) => {
                  const item = items.find((entry) => entry.dayOfWeek === dayOfWeek && entry.slot === slot);
                  const recipe = recipes.find((entry) => entry.id === item?.recipeId);
                  const warnings = recipe
                    ? recipeSafety(recipe, client).filter((issue) => issue.severity !== "tip")
                    : [];
                  return (
                    <li key={slot}>
                      <strong>{SLOT_LABELS[slot]}:</strong> {recipe?.title ?? "—"}
                      {warnings.map((issue) => (
                        <p key={issue.message} className="text-base font-bold text-[var(--warn)]">
                          {issue.message}
                        </p>
                      ))}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </StaffShell>
  );
}
