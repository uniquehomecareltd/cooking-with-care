import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StaffShell } from "@/components/StaffShell";
import { listClients } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PlannerIndexPage() {
  const clients = await listClients();
  return (
    <StaffShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Weekly meal plans</h1>
          <p className="mt-2 text-[var(--muted)]">
            Choose a client to plan Monday to Sunday, print a large menu, and build an aisle-grouped
            shopping list.
          </p>
        </div>
        <Link href="/clients/new" className="btn btn-primary">
          + Add Client
        </Link>
      </div>
      {clients.length === 0 ? (
        <EmptyState
          title="No meal plans yet"
          text="Add a real client first. Then you can plan their week and create a FOOD-04 shopping list."
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {clients.map((client) => (
            <Link key={client.id} href={`/planner/${client.id}`} className="card p-5">
              <h2 className="text-xl">{client.displayName}</h2>
              <p className="text-sm text-[var(--muted)]">
                {client.conditions.join(" · ") || "No conditions recorded"}
                {client.town ? ` · ${client.town}` : ""}
              </p>
            </Link>
          ))}
        </div>
      )}
    </StaffShell>
  );
}
