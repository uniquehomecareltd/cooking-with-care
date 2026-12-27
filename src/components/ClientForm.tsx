"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IDDSI_FLUID, IDDSI_FOOD } from "@/lib/constants";
import { IDDSI_EXPLAINER, iddsiBadgeLabel } from "@/lib/clinical";
import { CLIENT_ALLERGENS, HEALTH_CONDITIONS, type ClientAllergen, type ClientProfile } from "@/lib/types";

const EATING_MODES = [
  "",
  "Finger foods",
  "Soft and bite-sized",
  "Minced and moist",
  "Pureed",
  "High-contrast plating",
  "Small nourishing portions",
];

export function ClientForm({ client }: { client?: ClientProfile }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    displayName: client?.displayName ?? "",
    preferredName: client?.preferredName ?? "",
    town: client?.town ?? "",
    allergies: client?.allergies ?? [],
    allergiesVerified: client?.allergiesVerified ?? false,
    conditions: client?.conditions ?? [],
    iddsiFood: client?.iddsiFood ?? null,
    iddsiFluid: client?.iddsiFluid ?? null,
    saltNotes: client?.saltNotes ?? "",
    preferences: client?.preferences ?? "",
    carePlanNotes: client?.carePlanNotes ?? "",
    kitchenNotes: client?.kitchenNotes ?? "",
    hydrationNotes: client?.hydrationNotes ?? "",
    eatingMode: client?.eatingMode ?? "",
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
      setError(data.error || "Could not save the client.");
      return;
    }
    router.push(`/clients/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <p className="rounded-xl bg-[#eef6ea] p-3 text-sm">
        Enter this person&apos;s real care details. Use initials if you prefer not to store a full
        name.
      </p>
      {error && <p className="rounded-xl bg-[var(--warn-bg)] p-3 text-[var(--warn)]">{error}</p>}
      <label className="block">
        <span className="font-bold">Name or initials</span>
        <input
          className="field mt-1"
          value={form.displayName}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          placeholder="e.g. Client initials or preferred name"
          required
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="font-bold">Preferred name</span>
          <input
            className="field mt-1"
            value={form.preferredName}
            onChange={(e) => setForm({ ...form, preferredName: e.target.value })}
            placeholder="e.g. how they like to be addressed"
          />
        </label>
        <label>
          <span className="font-bold">Town</span>
          <input
            className="field mt-1"
            value={form.town}
            onChange={(e) => setForm({ ...form, town: e.target.value })}
            placeholder="e.g. town or area"
          />
        </label>
      </div>
      <fieldset>
        <legend className="font-bold">UK 14 allergens</legend>
        <label className="mt-2 flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.allergiesVerified}
            onChange={(e) => setForm({ ...form, allergiesVerified: e.target.checked })}
          />
          Allergies verified against AxisCare
        </label>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {CLIENT_ALLERGENS.map((allergen) => (
            <label key={allergen} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.allergies.includes(allergen)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    allergies: e.target.checked
                      ? [...form.allergies, allergen as ClientAllergen]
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
      <p className="rounded-xl bg-[#eef6ea] p-3 text-sm">{IDDSI_EXPLAINER}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="font-bold">IDDSI food level</span>
          <select
            className="field mt-1"
            value={form.iddsiFood ?? "unverified"}
            onChange={(e) =>
              setForm({
                ...form,
                iddsiFood: e.target.value === "unverified" ? null : Number(e.target.value),
              })
            }
          >
            <option value="unverified">{client ? iddsiBadgeLabel(client) : "No texture level prescribed"}</option>
            {[3, 4, 5, 6, 7].map((level) => (
              <option key={level} value={level}>
                {IDDSI_FOOD[level]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="font-bold">IDDSI fluid level</span>
          <select
            className="field mt-1"
            value={form.iddsiFluid ?? "unverified"}
            onChange={(e) =>
              setForm({
                ...form,
                iddsiFluid: e.target.value === "unverified" ? null : Number(e.target.value),
              })
            }
          >
            <option value="unverified">{client ? iddsiBadgeLabel(client) : "No texture level prescribed"}</option>
            {[0, 1, 2, 3, 4].map((level) => (
              <option key={level} value={level}>
                {IDDSI_FLUID[level]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="font-bold">Eating-mode preference</span>
        <select
          className="field mt-1"
          value={form.eatingMode}
          onChange={(e) => setForm({ ...form, eatingMode: e.target.value })}
        >
          {EATING_MODES.map((mode) => (
            <option key={mode || "none"} value={mode}>
              {mode || "No specific eating mode recorded"}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="font-bold">SALT plan notes</span>
        <textarea className="field mt-1" rows={3} value={form.saltNotes} onChange={(e) => setForm({ ...form, saltNotes: e.target.value })} placeholder="Texture or thickening instructions from the SALT plan" />
      </label>
      <label className="block">
        <span className="font-bold">Hydration notes</span>
        <textarea className="field mt-1" rows={3} value={form.hydrationNotes} onChange={(e) => setForm({ ...form, hydrationNotes: e.target.value })} placeholder="Preferred drinks, cups, and reminders to leave a drink within reach" />
      </label>
      <label className="block">
        <span className="font-bold">Likes and dislikes</span>
        <textarea className="field mt-1" rows={3} value={form.preferences} onChange={(e) => setForm({ ...form, preferences: e.target.value })} placeholder="Foods they enjoy, foods to avoid, and mealtime preferences" />
      </label>
      <label className="block">
        <span className="font-bold">Cupboard and kitchen notes</span>
        <textarea className="field mt-1" rows={3} value={form.kitchenNotes} onChange={(e) => setForm({ ...form, kitchenNotes: e.target.value })} placeholder="What is usually in the kitchen, storage notes, and shopping reminders" />
      </label>
      <label className="block">
        <span className="font-bold">Care plan notes</span>
        <textarea className="field mt-1" rows={3} value={form.carePlanNotes} onChange={(e) => setForm({ ...form, carePlanNotes: e.target.value })} placeholder="Notes from the care plan that carers should follow at mealtimes" />
      </label>
      <button className="btn btn-primary" type="submit">
        Save client
      </button>
    </form>
  );
}
