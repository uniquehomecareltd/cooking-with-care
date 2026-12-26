"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { RecipeImage } from "@/components/RecipeImage";
import { StaffShell } from "@/components/StaffShell";
import { DEMENTIA_MODES, recipesForMode, type DementiaModeId } from "@/lib/modes";
import type { Recipe } from "@/lib/types";

export default function DementiaModesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [modeId, setModeId] = useState<DementiaModeId>("finger-foods");

  useEffect(() => {
    fetch("/api/recipes")
      .then((res) => res.json())
      .then(setRecipes)
      .catch(() => setRecipes([]));
  }, []);

  const mode = DEMENTIA_MODES.find((item) => item.id === modeId) ?? DEMENTIA_MODES[0];
  const filtered = useMemo(() => recipesForMode(recipes, mode.tag), [recipes, mode.tag]);

  return (
    <StaffShell>
      <h1 className="text-3xl">Dementia-friendly eating modes</h1>
      <p className="mt-2 max-w-3xl text-[var(--muted)]">
        Practical filters and carer tips for familiar eating. These ideas support everyday care. They
        do not replace the care plan, GP, dietitian or SALT advice.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {DEMENTIA_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${modeId === item.id ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setModeId(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <section className="card mt-4 p-5">
        <h2 className="text-2xl">{mode.title}</h2>
        <p className="mt-2">{mode.summary}</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {mode.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((recipe) => (
          <Link key={recipe.id} href={`/recipes/${recipe.id}`} className="card overflow-hidden">
            <div className="h-36">
              <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
            </div>
            <div className="p-4">
              <p className="font-bold">{recipe.title}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{recipe.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </StaffShell>
  );
}
