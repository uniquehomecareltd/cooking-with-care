"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClientActions({
  clientId,
  archived,
}: {
  clientId: string;
  archived: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function archive(next: boolean) {
    setBusy(true);
    setError("");
    const response = await fetch(`/api/clients/${clientId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ archived: next }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Could not update this client.");
      return;
    }
    router.push(next ? "/clients" : `/clients/${clientId}`);
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this client and their meal plans, notes and shopping ticks?")) {
      return;
    }
    setBusy(true);
    setError("");
    const response = await fetch(`/api/clients/${clientId}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Could not delete this client.");
      return;
    }
    router.push("/clients");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => archive(!archived)}>
        {archived ? "Restore client" : "Archive client"}
      </button>
      <button type="button" className="btn btn-secondary" disabled={busy} onClick={remove}>
        Delete client
      </button>
      {error && <p className="w-full text-sm text-[var(--warn)]">{error}</p>}
    </div>
  );
}
