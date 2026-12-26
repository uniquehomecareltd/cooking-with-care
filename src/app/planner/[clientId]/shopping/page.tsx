import { notFound } from "next/navigation";
import { ShoppingList } from "@/components/ShoppingList";
import { StaffShell } from "@/components/StaffShell";
import { getClient, listPlanItems, shoppingForRecipes } from "@/lib/queries";
import { formatWeekLabel, mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export default async function ShoppingPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const client = await getClient(clientId);
  if (!client) notFound();
  const weekStart = mondayOf();
  const items = await listPlanItems(clientId, weekStart);
  const shopping = await shoppingForRecipes(
    clientId,
    weekStart,
    items.map((item) => item.recipeId),
  );
  return (
    <StaffShell>
      <h1 className="text-3xl">{client.preferredName}&apos;s shopping list</h1>
      <p className="mt-1 text-[var(--muted)]">{formatWeekLabel(weekStart)}</p>
      <div className="mt-4">
        <ShoppingList
          clientId={client.id}
          weekStart={weekStart}
          heading={`${client.preferredName} shopping list`}
          initialItems={shopping}
        />
      </div>
    </StaffShell>
  );
}
