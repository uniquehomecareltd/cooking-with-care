import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StaffShell } from "@/components/StaffShell";
import { listClients } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function FamilyPreviewPage() {
  const clients = await listClients();
  return (
    <StaffShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Family portal</h1>
          <p className="mt-2 max-w-3xl text-[var(--muted)]">
            These large-print, photo-led pages are designed to link from Unique Homecare&apos;s AxisCare
            Family Portal. Each client has a shareable link. Families can browse suitable meals, pick a
            week, leave a note, and make a shopping list.
          </p>
        </div>
        <Link href="/clients/new" className="btn btn-primary">
          + Add Client
        </Link>
      </div>
      {clients.length === 0 ? (
        <EmptyState
          title="No family views yet"
          text="Add a real client to create a shareable family link for meal picks, notes and shopping."
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {clients.map((client) => (
            <div key={client.id} className="card p-5">
              <h2 className="text-xl">{client.displayName}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Allergies: {client.allergies.join(", ") || "none recorded"} · IDDSI food {client.iddsiFood} ·
                fluid {client.iddsiFluid}
              </p>
              <Link href={`/family/${client.shareToken}`} className="btn btn-primary mt-3">
                Open family view
              </Link>
            </div>
          ))}
        </div>
      )}
    </StaffShell>
  );
}
