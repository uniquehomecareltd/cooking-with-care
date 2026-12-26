"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RecipeImage } from "@/components/RecipeImage";
import type { HallOfFameEntry, Recipe } from "@/lib/types";

const PHOTO_CHOICES = [
  { path: "", label: "No photo" },
  { path: "/photos/fruit-crumble.jpg", label: "Andrew's fruit crumble" },
  { path: "/photos/chicken-tomato-pepper.jpg", label: "Andrew's chicken in tomato sauce" },
  { path: "/photos/chocolate-sponge.jpg", label: "Andrew's chocolate sponge" },
  { path: "/photos/christmas-dinner.jpg", label: "Cooking with Care Christmas dinner" },
];

export function HallOfFameBoard({
  initialEntries,
  recipes,
}: {
  initialEntries: HallOfFameEntry[];
  recipes: Recipe[];
}) {
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    cookName: "",
    story: "",
    recipeId: "",
    imagePath: "",
    imageCredit: "",
  });

  function startEdit(entry: HallOfFameEntry) {
    setEditingId(entry.id);
    setForm({
      title: entry.title,
      cookName: entry.cookName,
      story: entry.story,
      recipeId: entry.recipeId ?? "",
      imagePath: entry.imagePath ?? "",
      imageCredit: entry.imageCredit,
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(editingId ? `/api/hall-of-fame/${editingId}` : "/api/hall-of-fame", {
      method: editingId ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...form,
        recipeId: form.recipeId || null,
        imagePath: form.imagePath || null,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not save this Hall of Fame entry.");
      return;
    }
    setEntries((current) =>
      editingId ? current.map((item) => (item.id === editingId ? data : item)) : [...current, data],
    );
    setEditingId(null);
    setForm({ title: "", cookName: "", story: "", recipeId: "", imagePath: "", imageCredit: "" });
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this Hall of Fame entry?")) return;
    const response = await fetch(`/api/hall-of-fame/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Could not delete this entry.");
      return;
    }
    setEntries((current) => current.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <form onSubmit={save} className="card space-y-3 p-5">
        <h2 className="text-xl">{editingId ? "Edit Hall of Fame entry" : "Add a real team dish"}</h2>
        {error && <p className="rounded-xl bg-[var(--warn-bg)] p-3 text-[var(--warn)]">{error}</p>}
        <label className="block">
          <span className="font-bold">Dish name</span>
          <input
            className="field mt-1"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. dish name"
            required
          />
        </label>
        <label className="block">
          <span className="font-bold">Cook or team</span>
          <input
            className="field mt-1"
            value={form.cookName}
            onChange={(e) => setForm({ ...form, cookName: e.target.value })}
            placeholder="e.g. carer or team name"
          />
        </label>
        <label className="block">
          <span className="font-bold">Story</span>
          <textarea
            className="field mt-1"
            rows={3}
            value={form.story}
            onChange={(e) => setForm({ ...form, story: e.target.value })}
            placeholder="What was cooked, and why it is useful for care visits"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="font-bold">Linked recipe</span>
            <select
              className="field mt-1"
              value={form.recipeId}
              onChange={(e) => setForm({ ...form, recipeId: e.target.value })}
            >
              <option value="">No linked recipe</option>
              {recipes.map((recipe) => (
                <option key={recipe.id} value={recipe.id}>
                  {recipe.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="font-bold">Photo</span>
            <select
              className="field mt-1"
              value={form.imagePath}
              onChange={(e) => setForm({ ...form, imagePath: e.target.value })}
            >
              {PHOTO_CHOICES.map((photo) => (
                <option key={photo.path || "none"} value={photo.path}>
                  {photo.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="font-bold">Photo credit</span>
          <input
            className="field mt-1"
            value={form.imageCredit}
            onChange={(e) => setForm({ ...form, imageCredit: e.target.value })}
            placeholder="e.g. Unique Homecare team photo"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" type="submit">
            {editingId ? "Save changes" : "Save entry"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {entries.length === 0 ? (
        <p className="card p-5 text-[var(--muted)]">No Hall of Fame dishes yet. Add a real team dish above.</p>
      ) : (
        entries.map((entry) => (
          <article key={entry.id} className="card overflow-hidden md:grid md:grid-cols-[0.9fr_1.1fr]">
            <div className="h-56 md:h-full md:min-h-72">
              <RecipeImage src={entry.imagePath} alt={entry.title} category="Dinner" />
            </div>
            <div className="p-5">
              {entry.cookName && <p className="chip">{entry.cookName}</p>}
              <h2 className="mt-2 text-2xl">{entry.title}</h2>
              {entry.story && <p className="mt-2 leading-relaxed">{entry.story}</p>}
              {entry.imageCredit && (
                <p className="mt-2 text-sm text-[var(--muted)]">Photo: {entry.imageCredit}</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {entry.recipeId && (
                  <Link href={`/recipes/${entry.recipeId}`} className="btn btn-primary">
                    Open the recipe
                  </Link>
                )}
                <button type="button" className="btn btn-secondary" onClick={() => startEdit(entry)}>
                  Edit
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => remove(entry.id)}>
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
