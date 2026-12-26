"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AISLES,
  HEALTH_CONDITIONS,
  RECIPE_CATEGORIES,
  UK_ALLERGENS,
  type Ingredient,
  type Recipe,
} from "@/lib/types";

const emptyIngredient = (): Ingredient => ({
  name: "",
  quantity: "",
  aisle: "Cupboard",
});

export function RecipeForm({ recipe }: { recipe?: Recipe }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: recipe?.title ?? "",
    category: recipe?.category ?? "Dinner",
    summary: recipe?.summary ?? "",
    prepMinutes: recipe?.prepMinutes ?? 10,
    cookMinutes: recipe?.cookMinutes ?? 20,
    servings: recipe?.servings ?? 1,
    ingredients: recipe?.ingredients?.length ? recipe.ingredients : [emptyIngredient()],
    method: recipe?.method?.join("\n") ?? "",
    allergens: recipe?.allergens ?? [],
    dietTags: recipe?.dietTags?.join(", ") ?? "",
    conditionTags: recipe?.conditionTags ?? [],
    iddsiFood: recipe?.iddsiFood ?? 6,
    iddsiFluid: recipe?.iddsiFluid ?? 0,
    imagePath: recipe?.imagePath ?? "",
    imageCredit: recipe?.imageCredit ?? "",
  });

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const payload = {
      ...form,
      ingredients: form.ingredients.filter((item) => item.name.trim()),
      method: form.method,
      dietTags: form.dietTags.split(",").map((item) => item.trim()).filter(Boolean),
      imagePath: form.imagePath || null,
      iddsiFood: form.category === "Nourishing Drinks" ? null : Number(form.iddsiFood),
      iddsiFluid: form.category === "Nourishing Drinks" ? Number(form.iddsiFluid) : null,
    };
    const response = await fetch(recipe ? `/api/recipes/${recipe.id}` : "/api/recipes", {
      method: recipe ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not save the recipe.");
      return;
    }
    router.push(`/recipes/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      {error && <p className="rounded-xl bg-[var(--warn-bg)] p-3 text-[var(--warn)]">{error}</p>}
      <label className="block">
        <span className="font-bold">Recipe name</span>
        <input className="field mt-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
      </label>
      <label className="block">
        <span className="font-bold">Category</span>
        <select className="field mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Recipe["category"] })}>
          {RECIPE_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="font-bold">Short summary</span>
        <textarea className="field mt-1" rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label>
          <span className="font-bold">Prep minutes</span>
          <input className="field mt-1" type="number" value={form.prepMinutes} onChange={(e) => setForm({ ...form, prepMinutes: Number(e.target.value) })} />
        </label>
        <label>
          <span className="font-bold">Cook minutes</span>
          <input className="field mt-1" type="number" value={form.cookMinutes} onChange={(e) => setForm({ ...form, cookMinutes: Number(e.target.value) })} />
        </label>
        <label>
          <span className="font-bold">Servings</span>
          <input className="field mt-1" type="number" value={form.servings} onChange={(e) => setForm({ ...form, servings: Number(e.target.value) })} />
        </label>
      </div>
      <div>
        <p className="font-bold">Ingredients</p>
        <div className="mt-2 space-y-2">
          {form.ingredients.map((ingredient, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_8rem_10rem]">
              <input
                className="field"
                placeholder="Ingredient"
                value={ingredient.name}
                onChange={(e) => {
                  const ingredients = [...form.ingredients];
                  ingredients[index] = { ...ingredient, name: e.target.value };
                  setForm({ ...form, ingredients });
                }}
              />
              <input
                className="field"
                placeholder="Quantity"
                value={ingredient.quantity}
                onChange={(e) => {
                  const ingredients = [...form.ingredients];
                  ingredients[index] = { ...ingredient, quantity: e.target.value };
                  setForm({ ...form, ingredients });
                }}
              />
              <select
                className="field"
                value={ingredient.aisle}
                onChange={(e) => {
                  const ingredients = [...form.ingredients];
                  ingredients[index] = { ...ingredient, aisle: e.target.value as Ingredient["aisle"] };
                  setForm({ ...form, ingredients });
                }}
              >
                {AISLES.map((aisle) => (
                  <option key={aisle}>{aisle}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary mt-2"
          onClick={() => setForm({ ...form, ingredients: [...form.ingredients, emptyIngredient()] })}
        >
          Add ingredient
        </button>
      </div>
      <label className="block">
        <span className="font-bold">Method, one step per line</span>
        <textarea className="field mt-1" rows={6} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} />
      </label>
      <fieldset>
        <legend className="font-bold">UK 14 allergens</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {UK_ALLERGENS.map((allergen) => (
            <label key={allergen} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.allergens.includes(allergen)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    allergens: e.target.checked
                      ? [...form.allergens, allergen]
                      : form.allergens.filter((item) => item !== allergen),
                  })
                }
              />
              {allergen}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-bold">Helpful for these conditions</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {HEALTH_CONDITIONS.map((condition) => (
            <label key={condition} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.conditionTags.includes(condition)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    conditionTags: e.target.checked
                      ? [...form.conditionTags, condition]
                      : form.conditionTags.filter((item) => item !== condition),
                  })
                }
              />
              {condition}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="font-bold">Diet tags, comma separated</span>
        <input className="field mt-1" value={form.dietTags} onChange={(e) => setForm({ ...form, dietTags: e.target.value })} />
      </label>
      {form.category === "Nourishing Drinks" ? (
        <label className="block">
          <span className="font-bold">IDDSI fluid level</span>
          <select className="field mt-1" value={form.iddsiFluid} onChange={(e) => setForm({ ...form, iddsiFluid: Number(e.target.value) })}>
            {[0, 1, 2, 3, 4].map((level) => (
              <option key={level} value={level}>
                Level {level}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label className="block">
          <span className="font-bold">IDDSI food level</span>
          <select className="field mt-1" value={form.iddsiFood ?? 6} onChange={(e) => setForm({ ...form, iddsiFood: Number(e.target.value) })}>
            {[3, 4, 5, 6, 7].map((level) => (
              <option key={level} value={level}>
                Level {level}
              </option>
            ))}
          </select>
        </label>
      )}
      <button className="btn btn-primary" type="submit">
        Save recipe
      </button>
    </form>
  );
}
