"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { SLOT_LABELS } from "@/lib/constants";
import { MEAL_SLOTS, type ClientProfile, type MealSlot, type NourishmentLog } from "@/lib/types";

const AMOUNTS = ["", "0%", "25%", "50%", "75%", "100%"];

export function NourishmentBoard({
  clients,
  initialLogs,
}: {
  clients: ClientProfile[];
  initialLogs: NourishmentLog[];
}) {
  const router = useRouter();
  const [logs, setLogs] = useState(initialLogs);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    clientId: clients[0]?.id ?? "",
    loggedOn: new Date().toISOString().slice(0, 10),
    mealSlot: "lunch",
    textureNotes: "",
    amountEaten: "",
    drinksNotes: "",
    notes: "",
  });

  const clientName = useMemo(() => {
    const map = new Map(clients.map((client) => [client.id, client.preferredName || client.displayName]));
    return (id: string) => map.get(id) ?? "Client";
  }, [clients]);

  function startEdit(log: NourishmentLog) {
    setEditingId(log.id);
    setForm({
      clientId: log.clientId,
      loggedOn: log.loggedOn,
      mealSlot: log.mealSlot,
      textureNotes: log.textureNotes,
      amountEaten: log.amountEaten,
      drinksNotes: log.drinksNotes,
      notes: log.notes,
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(editingId ? `/api/notes/${editingId}` : "/api/notes", {
      method: editingId ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not save this note.");
      return;
    }
    setLogs((current) =>
      editingId ? current.map((item) => (item.id === editingId ? data : item)) : [data, ...current],
    );
    setEditingId(null);
    setForm((current) => ({
      ...current,
      textureNotes: "",
      amountEaten: "",
      drinksNotes: "",
      notes: "",
    }));
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this texture and nourishment note?")) return;
    const response = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Could not delete this note.");
      return;
    }
    setLogs((current) => current.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={save} className="card space-y-3 p-5">
        <h2 className="text-xl">{editingId ? "Edit note" : "Add a texture and nourishment note"}</h2>
        {error && <p className="rounded-xl bg-[var(--warn-bg)] p-3 text-[var(--warn)]">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <label>
            <span className="font-bold">Client</span>
            <select
              className="field mt-1"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              required
            >
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.displayName}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="font-bold">Date</span>
            <input
              className="field mt-1"
              type="date"
              value={form.loggedOn}
              onChange={(e) => setForm({ ...form, loggedOn: e.target.value })}
            />
          </label>
          <label>
            <span className="font-bold">Meal</span>
            <select
              className="field mt-1"
              value={form.mealSlot}
              onChange={(e) => setForm({ ...form, mealSlot: e.target.value })}
            >
              {MEAL_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {SLOT_LABELS[slot as MealSlot]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="font-bold">Texture served</span>
          <textarea
            className="field mt-1"
            rows={2}
            value={form.textureNotes}
            onChange={(e) => setForm({ ...form, textureNotes: e.target.value })}
            placeholder="IDDSI texture served and any SALT notes followed"
          />
        </label>
        <label className="block">
          <span className="font-bold">Amount eaten</span>
          <select
            className="field mt-1"
            value={form.amountEaten}
            onChange={(e) => setForm({ ...form, amountEaten: e.target.value })}
          >
            {AMOUNTS.map((amount) => (
              <option key={amount || "none"} value={amount}>
                {amount || "Not recorded"}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-bold">Drinks</span>
          <textarea
            className="field mt-1"
            rows={2}
            value={form.drinksNotes}
            onChange={(e) => setForm({ ...form, drinksNotes: e.target.value })}
            placeholder="Drinks offered, amount taken, and whether a fresh drink was left within reach"
          />
        </label>
        <label className="block">
          <span className="font-bold">Care note</span>
          <textarea
            className="field mt-1"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Anything the next carer should know"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" type="submit">
            {editingId ? "Save changes" : "Save note"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditingId(null);
                setForm((current) => ({
                  ...current,
                  textureNotes: "",
                  amountEaten: "",
                  drinksNotes: "",
                  notes: "",
                }));
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {logs.length === 0 ? (
        <p className="card p-5 text-[var(--muted)]">No texture or nourishment notes yet. Save the first real note above.</p>
      ) : (
        <ul className="space-y-3">
          {logs.map((log) => (
            <li key={log.id} className="card p-5">
              <p className="font-bold">
                {clientName(log.clientId)} · {log.loggedOn}
                {log.mealSlot ? ` · ${SLOT_LABELS[log.mealSlot as MealSlot] ?? log.mealSlot}` : ""}
              </p>
              {log.textureNotes && <p className="mt-2">Texture: {log.textureNotes}</p>}
              {log.amountEaten && <p>Eaten: {log.amountEaten}</p>}
              {log.drinksNotes && <p>Drinks: {log.drinksNotes}</p>}
              {log.notes && <p>{log.notes}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => startEdit(log)}>
                  Edit
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => remove(log.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
