"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { RecipeImage } from "@/components/RecipeImage";
import { StaffShell } from "@/components/StaffShell";
import { QUICK_INGREDIENTS } from "@/lib/constants";
import { matchCount, rescueMeals, totalMinutes } from "@/lib/modes";
import type { ClientProfile, Recipe } from "@/lib/types";

function matches(recipe: Recipe, terms: string[]) {
  const hit = matchCount(recipe, terms);
  return { hit, missing: Math.max(recipe.ingredients.length - hit, 0) };
}

export default function FinderPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [terms, setTerms] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [rescue, setRescue] = useState(false);
  const [clientId, setClientId] = useState("");
  const rescueRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch("/api/recipes")
      .then((res) => res.json())
      .then(setRecipes)
      .catch(() => setRecipes([]));
    fetch("/api/clients")
      .then((res) => res.json())
      .then(setClients)
      .catch(() => setClients([]));
  }, []);

  function addTerm(raw: string) {
    const term = raw.trim().toLowerCase();
    if (!term) return;
    setTerms((current) => (current.includes(term) ? current : [...current, term]));
    setDraft("");
  }

  const client = clients.find((item) => item.id === clientId) ?? null;

  const results = useMemo(() => {
    return recipes
      .map((recipe) => ({ recipe, ...matches(recipe, terms) }))
      .filter((item) => terms.length === 0 || item.hit > 0)
      .sort((a, b) => b.hit - a.hit || a.missing - b.missing);
  }, [recipes, terms]);

  const rescueResults = useMemo(
    () => rescueMeals(recipes, terms, client, 3),
    [recipes, terms, client],
  );

  useEffect(() => {
    if (!rescue || terms.length === 0) return;
    rescueRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [rescue, terms, clientId, rescueResults.length]);

  return (
    <StaffShell>
      <h1 className="text-3xl">What can I make?</h1>
      <p className="mt-2 max-w-2xl text-[var(--muted)]">
        Pick or type the ingredients in the client&apos;s kitchen. Use 15-minute rescue when the
        planned meal changes or the person is not in the mood for it.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className={`btn ${rescue ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setRescue((current) => !current)}
        >
          {rescue ? "15-minute rescue on" : "15-minute Fridge & Cupboard Rescue"}
        </button>
      </div>

      <div className="card mt-4 p-4">
        {rescue && (
          <p className="mb-3 rounded-xl bg-[#eef6ea] p-3 text-sm">
            Rescue mode shows up to 3 safe, comforting meals that take 15 minutes or less. Choose a
            sample client to hide allergy or texture clashes. Always follow that person&apos;s care
            plan.
          </p>
        )}
        <label className="mb-3 block">
          <span className="font-bold">Check against a sample client</span>
          <select
            className="field mt-1"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
          >
            <option value="">Any client — still check the care plan</option>
            {clients.map((item) => (
              <option key={item.id} value={item.id}>
                {item.displayName}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <input
            className="field"
            placeholder="Type an ingredient"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                addTerm(draft);
              }
            }}
          />
          <button type="button" className="btn btn-primary" onClick={() => addTerm(draft)}>
            Add
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_INGREDIENTS.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${terms.includes(item) ? "!bg-teal !text-white" : ""}`}
              onClick={() =>
                setTerms((current) =>
                  current.includes(item) ? current.filter((term) => term !== item) : [...current, item],
                )
              }
            >
              {item}
            </button>
          ))}
        </div>
        {terms.length > 0 && (
          <p className="mt-3 text-sm">
            Looking for: {terms.join(", ")}{" "}
            <button type="button" className="font-bold text-teal" onClick={() => setTerms([])}>
              Clear
            </button>
          </p>
        )}
      </div>

      {rescue ? (
        <section ref={rescueRef} className="mt-5 scroll-mt-28">
          <h2 className="text-2xl">3 rescue meals</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ready in 15 minutes or less
            {client ? ` and checked for ${client.preferredName}` : ""}.
          </p>
          {rescueResults.length === 0 ? (
            <p className="card mt-3 p-4">
              No 15-minute meal matches those ingredients
              {client ? ` safely for ${client.preferredName}` : ""}. Try fewer ingredients, or check
              the care plan before offering a different texture.
            </p>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {rescueResults.map((recipe) => (
                <Link key={recipe.id} href={`/recipes/${recipe.id}`} className="card overflow-hidden">
                  <div className="h-36">
                    <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
                  </div>
                  <div className="p-4">
                    <p className="font-bold">{recipe.title}</p>
                    <p className="text-sm text-[var(--muted)]">
                      Ready in {totalMinutes(recipe)} min · {recipe.summary}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {results.map(({ recipe, hit }) => (
            <Link key={recipe.id} href={`/recipes/${recipe.id}`} className="card overflow-hidden">
              <div className="h-36">
                <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
              </div>
              <div className="p-4">
                <p className="font-bold">{recipe.title}</p>
                <p className="text-sm text-[var(--muted)]">
                  {terms.length ? `${hit} matching ingredient${hit === 1 ? "" : "s"}` : recipe.category}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </StaffShell>
  );
}
