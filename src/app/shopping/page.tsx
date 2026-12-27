import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StaffShell } from "@/components/StaffShell";
import { listClients } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ShoppingIndexPage() {
  const clients = await listClients();
  return (
    <StaffShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Shopping lists</h1>
          <p className="mt-2 text-[var(--muted)]">
            FOOD-04 shopping lists are built from each client&apos;s real weekly meal plan. Check
            cupboards first, then buy only what is missing.
          </p>
        </div>
        <Link href="/clients/new" className="btn btn-primary">
          + Add Client
        </Link>
      </div>
      {clients.length === 0 ? (
        <EmptyState
          title="No shopping lists yet"
          text="Add a real client and plan their meals. The shopping list will then use those recipes."
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {clients.map((client) => (
            <Link key={client.id} href={`/planner/${client.id}/shopping`} className="card p-5">
              <h2 className="text-xl">{client.displayName}</h2>
              <p className="text-sm text-[var(--muted)]">Open this week&apos;s FOOD-04 shopping list</p>
            </Link>
          ))}
        </div>
      )}
    </StaffShell>
  );
}
