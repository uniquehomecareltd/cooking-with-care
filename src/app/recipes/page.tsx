"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { RecipeImage } from "@/components/RecipeImage";
import { StaffShell } from "@/components/StaffShell";
import { DEMENTIA_MODES } from "@/lib/modes";
import { RECIPE_CATEGORIES, type Recipe } from "@/lib/types";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [modeTag, setModeTag] = useState("All");
  const [favouritesOnly, setFavouritesOnly] = useState(false);

  useEffect(() => {
    fetch("/api/recipes")
      .then((res) => res.json())
      .then(setRecipes)
      .catch(() => setRecipes([]));
  }, []);

  const filtered = useMemo(() => {
    return recipes.filter((recipe) => {
      if (category !== "All" && recipe.category !== category) return false;
      if (modeTag !== "All" && !recipe.dietTags.includes(modeTag)) return false;
      if (favouritesOnly && !recipe.isFavourite) return false;
      const hay = `${recipe.title} ${recipe.summary} ${recipe.ingredients.map((i) => i.name).join(" ")}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    });
  }, [recipes, query, category, modeTag, favouritesOnly]);

  async function toggleFavourite(recipe: Recipe) {
    const next = !recipe.isFavourite;
    setRecipes((current) =>
      current.map((item) => (item.id === recipe.id ? { ...item, isFavourite: next } : item)),
    );
    await fetch(`/api/recipes/${recipe.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ isFavourite: next }),
    });
  }

  return (
    <StaffShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Recipe library</h1>
          <p className="mt-1 text-[var(--muted)]">
            Practical British care-kitchen recipes, including Andrew&apos;s Cooking with Care dishes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dementia" className="btn btn-secondary">
            Dementia eating modes
          </Link>
          <Link href="/recipes/new" className="btn btn-primary">
            Add a recipe
          </Link>
        </div>
      </div>

      <div className="card mt-4 grid gap-3 p-4 md:grid-cols-[1fr_auto_auto]">
        <input
          className="field"
          placeholder="Search recipes or ingredients"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option>All</option>
          {RECIPE_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 px-2 font-bold">
          <input
            type="checkbox"
            checked={favouritesOnly}
            onChange={(event) => setFavouritesOnly(event.target.checked)}
          />
          Favourites
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={`chip ${modeTag === "All" ? "!bg-teal !text-white" : ""}`}
          onClick={() => setModeTag("All")}
        >
          All dishes
        </button>
        {DEMENTIA_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className={`chip ${modeTag === mode.tag ? "!bg-teal !text-white" : ""}`}
            onClick={() => setModeTag(mode.tag)}
          >
            {mode.title}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((recipe) => (
          <article key={recipe.id} className="card overflow-hidden">
            <Link href={`/recipes/${recipe.id}`} className="block h-40">
              <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
            </Link>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/recipes/${recipe.id}`} className="font-bold hover:text-teal">
                  {recipe.title}
                </Link>
                <button
                  type="button"
                  className="text-xl"
                  aria-label={recipe.isFavourite ? "Remove favourite" : "Save favourite"}
                  onClick={() => toggleFavourite(recipe)}
                >
                  {recipe.isFavourite ? "♥" : "♡"}
                </button>
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">{recipe.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                <span className="chip">{recipe.category}</span>
                <span className="chip-sage chip">{recipe.prepMinutes + recipe.cookMinutes} min</span>
                {recipe.allergens.slice(0, 2).map((allergen) => (
                  <span key={allergen} className="chip chip-warn">
                    {allergen}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
