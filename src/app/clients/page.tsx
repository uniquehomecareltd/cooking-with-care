import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StaffShell } from "@/components/StaffShell";
import { listClients } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const [clients, archived] = await Promise.all([
    listClients(),
    listClients({ includeArchived: true }),
  ]);
  const archivedClients = archived.filter((client) => client.archivedAt);
  return (
    <StaffShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Client profiles</h1>
          <p className="mt-1 text-[var(--muted)]">
            Add real clients with allergies, IDDSI levels, eating preferences and kitchen notes.
          </p>
        </div>
        <Link href="/clients/new" className="btn btn-primary">
          + Add Client
        </Link>
      </div>
      {clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          text="Add the first real client to plan meals, build a shopping list and share a family view."
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {clients.map((client) => (
            <Link key={client.id} href={`/clients/${client.id}`} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl">{client.displayName}</h2>
                  <p className="text-sm text-[var(--muted)]">
                    {client.town || "Town not recorded"} · IDDSI food {client.iddsiFood} · fluid {client.iddsiFluid}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {client.conditions.map((condition) => (
                  <span key={condition} className="chip">
                    {condition}
                  </span>
                ))}
                {client.allergies.map((allergy) => (
                  <span key={allergy} className="chip chip-warn">
                    {allergy}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
      {archivedClients.length > 0 && (
        <section className="mt-6">
          <h2 className="text-xl">Archived clients</h2>
          <div className="mt-3 grid gap-3">
            {archivedClients.map((client) => (
              <Link key={client.id} href={`/clients/${client.id}`} className="card p-5">
                <h3 className="text-lg">{client.displayName}</h3>
                <p className="text-sm text-[var(--muted)]">Archived · open to restore or delete</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </StaffShell>
  );
}
