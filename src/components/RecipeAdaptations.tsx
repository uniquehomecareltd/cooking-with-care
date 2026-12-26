"use client";

import { useState } from "react";
import { adaptationNotes, type AdaptationMode } from "@/lib/modes";
import type { Recipe } from "@/lib/types";

const OPTIONS: { id: AdaptationMode; label: string }[] = [
  { id: "as-written", label: "As written" },
  { id: "soft", label: "Soft / fork-mashable / IDDSI" },
  { id: "nourish", label: "Gentle extra nourishment" },
];

export function RecipeAdaptations({ recipe }: { recipe: Recipe }) {
  const [mode, setMode] = useState<AdaptationMode>("as-written");
  const notes = adaptationNotes(recipe, mode);

  return (
    <section className="card mt-5 p-5">
      <h2 className="text-xl">One-tap texture and nourishment notes</h2>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Use these notes only when they match this person&apos;s care plan, GP, dietitian or SALT
        guidance. There is no universal calorie or protein target.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`btn ${mode === option.id ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setMode(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <ul className="mt-4 list-disc space-y-2 pl-5">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}
