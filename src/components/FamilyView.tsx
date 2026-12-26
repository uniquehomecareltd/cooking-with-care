"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RecipeImage } from "@/components/RecipeImage";
import { ShoppingList } from "@/components/ShoppingList";
import { SLOT_LABELS } from "@/lib/constants";
import { allergyStatusLabel, formatIddsiFluid, formatIddsiFood } from "@/lib/clinical";
import { DAYS, MEAL_SLOTS, type FamilyNote, type FamilyPick, type MealSlot, type Recipe, type SafetyIssue, type ShoppingItem } from "@/lib/types";

type FamilyRecipe = {
  recipe: Recipe;
  issues: SafetyIssue[];
  score: number;
};

type FamilyPayload = {
  client: {
    preferredName: string;
    displayName: string;
    allergies: string[];
    allergiesVerified: boolean;
    conditions: string[];
    saltNotes: string;
    iddsiFood: number | null;
    iddsiFluid: number | null;
    preferences: string;
  };
  weekStart: string;
  recipes: FamilyRecipe[];
  picks: FamilyPick[];
  notes: FamilyNote[];
  shopping: ShoppingItem[];
};

export function FamilyView({
  token,
  clientId,
  initial,
}: {
  token: string;
  clientId: string;
  initial: FamilyPayload;
}) {
  const [data, setData] = useState(initial);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [showBlocked, setShowBlocked] = useState(false);

  const suitable = useMemo(
    () => data.recipes.filter((item) => item.score >= 0 || showBlocked),
    [data.recipes, showBlocked],
  );

  async function refresh(next: FamilyPayload) {
    setData(next);
  }

  async function pick(dayOfWeek: number, slot: MealSlot, recipeId: string) {
    const response = await fetch(`/api/family/${token}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        weekStart: data.weekStart,
        dayOfWeek,
        slot,
        recipeId: recipeId || null,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "That meal could not be saved.");
      return;
    }
    setMessage("Saved for the care team.");
    await refresh(payload);
  }

  async function sendNote(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch(`/api/family/${token}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ weekStart: data.weekStart, note }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "The note could not be saved.");
      return;
    }
    setNote("");
    setMessage("Thank you. Your note is with the care team.");
    await refresh(payload);
  }

  async function editNote(id: string, current: string) {
    const next = window.prompt("Update this note", current);
    if (next == null) return;
    const response = await fetch(`/api/family/${token}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, note: next }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "The note could not be updated.");
      return;
    }
    setMessage("Note updated.");
    await refresh(payload);
  }

  async function removeNote(id: string) {
    if (!window.confirm("Delete this note?")) return;
    const response = await fetch(`/api/family/${token}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "The note could not be deleted.");
      return;
    }
    setMessage("Note deleted.");
    await refresh(payload);
  }

  return (
    <div className="family-view min-h-screen bg-[var(--cream)] pb-10">
      <header className="border-b border-[var(--line)] bg-[var(--teal-dark)] px-4 py-5 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#b7ddd8]">Unique Homecare</p>
            <h1 className="text-3xl">Cooking with Care</h1>
            <p className="mt-1 max-w-2xl text-base text-[#e7f4f2]">
              A Unique Homecare service supporting {data.client.preferredName} to eat and drink well at home.
            </p>
          </div>
          <Link href="/" className="btn btn-secondary no-print">
            Staff workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <section className="card p-5">
          <h2>Meals for {data.client.preferredName}</h2>
          <p className="mt-2">
            IDDSI food texture: {formatIddsiFood(data.client.iddsiFood, data.client)}. IDDSI drinks: {formatIddsiFluid(data.client.iddsiFluid, data.client)}.
          </p>
          <p className="mt-1">Week of {data.weekStart}. Choose breakfast, lunch, dinner, snacks and drinks for each day.</p>
          <p className="mt-1">
            Allergies: {allergyStatusLabel(data.client)}
            {!data.client.allergiesVerified && data.client.allergies.length > 0
              ? ". Allergies not recorded — confirm with client/family"
              : ""}
            .
          </p>
          {data.client.preferences && <p className="mt-2">{data.client.preferences}</p>}
          {data.client.saltNotes && <p className="mt-2">{data.client.saltNotes}</p>}
        </section>

        <section className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Choose meals for the week</h2>
            <label className="flex items-center gap-2 text-base">
              <input type="checkbox" checked={showBlocked} onChange={(e) => setShowBlocked(e.target.checked)} />
              Show meals that need a safety check
            </label>
          </div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {suitable.map(({ recipe, issues, score }) => (
              <article key={recipe.id} className="card overflow-hidden">
                <div className="h-44">
                  <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
                </div>
                <div className="p-4">
                  <h3 className="text-2xl">{recipe.title}</h3>
                  <p className="mt-1">{recipe.summary}</p>
                  {recipe.imageCredit && <p className="mt-1 text-sm">Photo: {recipe.imageCredit}</p>}
                  {score < 0 && (
                    <p className="mt-2 font-bold text-[var(--warn)]">
                      {issues.find((issue) => issue.severity === "block")?.message}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-6 space-y-4">
          <h2>This week&apos;s picks</h2>
          {DAYS.map((day, dayOfWeek) => (
            <div key={day} className="card p-4">
              <h3 className="text-2xl">{day}</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {MEAL_SLOTS.map((slot) => {
                  const current = data.picks.find((item) => item.dayOfWeek === dayOfWeek && item.slot === slot);
                  return (
                    <label key={slot} className="block">
                      <span className="font-bold">{SLOT_LABELS[slot]}</span>
                      <select
                        className="field mt-1"
                        value={current?.recipeId ?? ""}
                        onChange={(event) => pick(dayOfWeek, slot, event.target.value)}
                      >
                        <option value="">No pick yet</option>
                        {data.recipes
                          .filter((item) => item.score >= 0)
                          .map(({ recipe }) => (
                            <option key={recipe.id} value={recipe.id}>
                              {recipe.title}
                            </option>
                          ))}
                      </select>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <section className="mt-6">
          <h2>Shopping list for chosen meals</h2>
          <div className="mt-3">
            <ShoppingList
              clientId={clientId}
              weekStart={data.weekStart}
              heading={`${data.client.preferredName} family shopping list`}
              initialItems={data.shopping}
            />
          </div>
        </section>

        <section className="card mt-6 p-5">
          <h2>Note for the care team</h2>
          <form onSubmit={sendNote} className="mt-3 space-y-3">
            <textarea
              className="field"
              rows={4}
              maxLength={500}
              placeholder="Favourite meals, foods to avoid, or anything that would help this week"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <button className="btn btn-primary" type="submit">
              Send note
            </button>
          </form>
          {message && <p className="mt-3 font-bold text-teal">{message}</p>}
          <ul className="mt-4 space-y-2">
            {data.notes.map((item) => (
              <li key={item.id} className="rounded-xl bg-[var(--cream)] p-3">
                <p>{item.note}</p>
                <div className="mt-2 flex flex-wrap gap-2 no-print">
                  <button type="button" className="btn btn-secondary" onClick={() => editNote(item.id, item.note)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => removeNote(item.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
