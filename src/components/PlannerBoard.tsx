"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SLOT_LABELS } from "@/lib/constants";
import { recipeSafety } from "@/lib/safety";
import { DAYS, MEAL_SLOTS, type ClientProfile, type MealPlanItem, type MealSlot, type Recipe } from "@/lib/types";

export function PlannerBoard({
  client,
  weekStart,
  weekLabel,
  initialItems,
  recipes,
}: {
  client: ClientProfile;
  weekStart: string;
  weekLabel: string;
  initialItems: MealPlanItem[];
  recipes: Recipe[];
}) {
  const [items, setItems] = useState(initialItems);
  const [saving, setSaving] = useState("");

  const lookup = useMemo(() => {
    const map = new Map<string, MealPlanItem>();
    for (const item of items) map.set(`${item.dayOfWeek}-${item.slot}`, item);
    return map;
  }, [items]);

  async function changeSlot(dayOfWeek: number, slot: MealSlot, recipeId: string) {
    setSaving(`${dayOfWeek}-${slot}`);
    const response = await fetch(`/api/plans/${client.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        weekStart,
        dayOfWeek,
        slot,
        recipeId: recipeId || null,
      }),
    });
    const data = await response.json();
    if (response.ok) setItems(data.items);
    setSaving("");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">{client.preferredName}&apos;s week</h1>
          <p className="text-[var(--muted)]">{weekLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <Link href={`/planner/${client.id}/print`} className="btn btn-secondary">
            Large-print menu
          </Link>
          <Link href={`/planner/${client.id}/shopping`} className="btn btn-primary">
            Shopping list
          </Link>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {DAYS.map((day, dayOfWeek) => (
          <section key={day} className="card p-4">
            <h2 className="text-xl">{day}</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {MEAL_SLOTS.map((slot) => {
                const current = lookup.get(`${dayOfWeek}-${slot}`);
                const recipe = recipes.find((entry) => entry.id === current?.recipeId);
                const issues = recipe ? recipeSafety(recipe, client) : [];
                return (
                  <label key={slot} className="block">
                    <span className="text-sm font-bold">{SLOT_LABELS[slot]}</span>
                    <select
                      className="field mt-1"
                      value={current?.recipeId ?? ""}
                      disabled={saving === `${dayOfWeek}-${slot}`}
                      onChange={(event) => changeSlot(dayOfWeek, slot, event.target.value)}
                    >
                      <option value="">Not planned</option>
                      {recipes.map((entry) => (
                        <option key={entry.id} value={entry.id}>
                          {entry.title}
                        </option>
                      ))}
                    </select>
                    {issues
                      .filter((issue) => issue.severity !== "tip")
                      .map((issue) => (
                        <p
                          key={issue.message}
                          className={`mt-1 text-xs ${issue.severity === "block" ? "text-[var(--warn)]" : "text-amber-800"}`}
                        >
                          {issue.message}
                        </p>
                      ))}
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
