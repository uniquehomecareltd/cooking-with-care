import Link from "next/link";
import { StaffShell } from "@/components/StaffShell";
import { listClients } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await listClients();
  return (
    <StaffShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Client profiles</h1>
          <p className="mt-1 text-[var(--muted)]">
            These are realistic sample profiles for training. They are not real client records.
          </p>
        </div>
        <Link href="/clients/new" className="btn btn-primary">
          Add a sample profile
        </Link>
      </div>
      <div className="mt-4 grid gap-3">
        {clients.map((client) => (
          <Link key={client.id} href={`/clients/${client.id}`} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-xl">{client.displayName}</h2>
                <p className="text-sm text-[var(--muted)]">
                  {client.town} · IDDSI food {client.iddsiFood} · fluid {client.iddsiFluid}
                </p>
              </div>
              {client.isSample && <span className="chip">Sample</span>}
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
    </StaffShell>
  );
}
