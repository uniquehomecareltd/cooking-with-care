import { EmptyState } from "@/components/EmptyState";
import { NourishmentBoard } from "@/components/NourishmentBoard";
import { StaffShell } from "@/components/StaffShell";
import { listClients, listNourishmentLogs } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NotesPage() {
  const [clients, logs] = await Promise.all([listClients(), listNourishmentLogs()]);
  return (
    <StaffShell>
      <h1 className="text-3xl">Texture and nourishment notes</h1>
      <p className="mt-2 max-w-3xl text-[var(--muted)]">
        Record the texture served, how much was eaten, and drinks offered. These notes support the
        visit. Actual intake is still logged on the AxisCare Fluid, Food & Bowel Monitoring Chart.
      </p>
      {clients.length === 0 ? (
        <EmptyState
          title="No clients to log yet"
          text="Add a real client first, then save texture and nourishment notes for their visits."
        />
      ) : (
        <div className="mt-4">
          <NourishmentBoard clients={clients} initialLogs={logs} />
        </div>
      )}
    </StaffShell>
  );
}
