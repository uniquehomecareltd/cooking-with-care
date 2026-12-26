import { notFound } from "next/navigation";
import { PlannerBoard } from "@/components/PlannerBoard";
import { StaffShell } from "@/components/StaffShell";
import { getClient, listPlanItems, listRecipes } from "@/lib/queries";
import { formatWeekLabel, mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export default async function PlannerPage({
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
      <PlannerBoard
        client={client}
        weekStart={weekStart}
        weekLabel={formatWeekLabel(weekStart)}
        initialItems={items}
        recipes={recipes}
      />
    </StaffShell>
  );
}
