"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IDDSI_FLUID, IDDSI_FOOD } from "@/lib/constants";
import { HEALTH_CONDITIONS, UK_ALLERGENS, type ClientProfile } from "@/lib/types";

export function ClientForm({ client }: { client?: ClientProfile }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    displayName: client?.displayName ?? "",
    preferredName: client?.preferredName ?? "",
    town: client?.town ?? "",
    allergies: client?.allergies ?? [],
    conditions: client?.conditions ?? [],
    iddsiFood: client?.iddsiFood ?? 7,
    iddsiFluid: client?.iddsiFluid ?? 0,
    saltNotes: client?.saltNotes ?? "",
    preferences: client?.preferences ?? "",
    carePlanNotes: client?.carePlanNotes ?? "",
  });

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch(client ? `/api/clients/${client.id}` : "/api/clients", {
      method: client ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not save the profile.");
      return;
    }
    router.push(`/clients/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <p className="rounded-xl bg-[#eef6ea] p-3 text-sm">
        Use sample or training profiles only. Do not enter real client records in this demo app.
      </p>
      {error && <p className="rounded-xl bg-[var(--warn-bg)] p-3 text-[var(--warn)]">{error}</p>}
      <label className="block">
        <span className="font-bold">Display name</span>
        <input className="field mt-1" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="font-bold">Preferred name</span>
          <input className="field mt-1" value={form.preferredName} onChange={(e) => setForm({ ...form, preferredName: e.target.value })} />
        </label>
        <label>
          <span className="font-bold">Town</span>
          <input className="field mt-1" value={form.town} onChange={(e) => setForm({ ...form, town: e.target.value })} />
        </label>
      </div>
      <fieldset>
        <legend className="font-bold">UK 14 allergens</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {UK_ALLERGENS.map((allergen) => (
            <label key={allergen} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.allergies.includes(allergen)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    allergies: e.target.checked
                      ? [...form.allergies, allergen]
                      : form.allergies.filter((item) => item !== allergen),
                  })
                }
              />
              {allergen}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-bold">Health conditions</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {HEALTH_CONDITIONS.map((condition) => (
            <label key={condition} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.conditions.includes(condition)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    conditions: e.target.checked
                      ? [...form.conditions, condition]
                      : form.conditions.filter((item) => item !== condition),
                  })
                }
              />
              {condition}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="font-bold">IDDSI food level</span>
          <select className="field mt-1" value={form.iddsiFood} onChange={(e) => setForm({ ...form, iddsiFood: Number(e.target.value) })}>
            {[3, 4, 5, 6, 7].map((level) => (
              <option key={level} value={level}>
                {IDDSI_FOOD[level]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="font-bold">IDDSI fluid level</span>
          <select className="field mt-1" value={form.iddsiFluid} onChange={(e) => setForm({ ...form, iddsiFluid: Number(e.target.value) })}>
            {[0, 1, 2, 3, 4].map((level) => (
              <option key={level} value={level}>
                {IDDSI_FLUID[level]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="font-bold">SALT plan notes</span>
        <textarea className="field mt-1" rows={3} value={form.saltNotes} onChange={(e) => setForm({ ...form, saltNotes: e.target.value })} />
      </label>
      <label className="block">
        <span className="font-bold">Food preferences</span>
        <textarea className="field mt-1" rows={3} value={form.preferences} onChange={(e) => setForm({ ...form, preferences: e.target.value })} />
      </label>
      <label className="block">
        <span className="font-bold">Care plan notes</span>
        <textarea className="field mt-1" rows={3} value={form.carePlanNotes} onChange={(e) => setForm({ ...form, carePlanNotes: e.target.value })} />
      </label>
      <button className="btn btn-primary" type="submit">
        Save profile
      </button>
    </form>
  );
}
