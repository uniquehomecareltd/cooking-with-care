import Link from "next/link";
import { StaffShell } from "@/components/StaffShell";
import { listClients } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PlannerIndexPage() {
  const clients = await listClients();
  return (
    <StaffShell>
      <h1 className="text-3xl">Weekly meal plans</h1>
      <p className="mt-2 text-[var(--muted)]">
        Choose a sample client to plan Monday to Sunday, print a large menu, and build an aisle-grouped
        shopping list.
      </p>
      <div className="mt-4 grid gap-3">
        {clients.map((client) => (
          <Link key={client.id} href={`/planner/${client.id}`} className="card p-5">
            <h2 className="text-xl">{client.displayName}</h2>
            <p className="text-sm text-[var(--muted)]">
              {client.conditions.join(" · ")} · IDDSI {client.iddsiFood}
            </p>
          </Link>
        ))}
      </div>
    </StaffShell>
  );
}
