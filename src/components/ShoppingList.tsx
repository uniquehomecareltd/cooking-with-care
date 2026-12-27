"use client";

import { useEffect, useMemo, useState } from "react";
import { groupByAisle, shoppingListText, stillToBuy } from "@/lib/shopping";
import type { ShoppingItem } from "@/lib/types";

export function ShoppingList({
  clientId,
  weekStart,
  heading,
  initialItems,
}: {
  clientId: string;
  weekStart: string;
  heading: string;
  initialItems: ShoppingItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const [status, setStatus] = useState("");
  const grouped = useMemo(() => groupByAisle(items), [items]);
  const remaining = useMemo(() => stillToBuy(items), [items]);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  async function toggle(item: ShoppingItem) {
    const next = !item.inCupboard;
    setItems((current) =>
      current.map((entry) => (entry.key === item.key ? { ...entry, inCupboard: next } : entry)),
    );
    await fetch("/api/cupboard", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        clientId,
        weekStart,
        itemKey: item.key,
        inCupboard: next,
      }),
    });
  }

  async function copyText(text: string, done: string) {
    await navigator.clipboard.writeText(text);
    setStatus(done);
  }

  async function shareList() {
    const text = shoppingListText(items, heading, { stillToBuyOnly: true });
    if (navigator.share) {
      try {
        await navigator.share({ title: heading, text });
        setStatus("Shopping list shared.");
        return;
      } catch {
        // Fall through to copy if sharing is cancelled or unavailable.
      }
    }
    await copyText(text, "Shopping list copied, ready to share.");
  }

  return (
    <div>
      <section className="card mb-4 border-l-4 p-4" style={{ borderLeftColor: "#1a7a72" }}>
        <p className="text-xs font-bold uppercase tracking-wide text-teal">FOOD-04 · Step 1</p>
        <h2 className="mt-1 text-2xl">Check cupboards first</h2>
        <p className="mt-2 text-sm leading-relaxed">
          Before shopping, check existing stock, dates, planned meals, the person&apos;s choices and
          household storage. Tick anything already in the cupboard or fridge so supplies are not
          duplicated.
        </p>
        <p className="mt-3 font-bold">
          {remaining.length} still to buy · {items.length - remaining.length} already in
        </p>
      </section>

      <div className="no-print mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => copyText(shoppingListText(items, heading), "Full shopping list copied.")}
        >
          Copy list
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            copyText(
              shoppingListText(items, heading, { stillToBuyOnly: true }),
              "Still-to-buy list copied.",
            )
          }
        >
          Copy still to buy
        </button>
        <button type="button" className="btn btn-primary" onClick={shareList}>
          Share list
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          Print list
        </button>
      </div>
      {status && <p className="mb-3 font-bold text-teal">{status}</p>}
      {items.length === 0 && (
        <p className="card mb-3 p-4">
          No meals are planned for this week yet, so the shopping list is empty. Add meals to the
          weekly plan first.
        </p>
      )}
      {grouped.map((group) => (
        <section key={group.aisle} className="card mb-3 p-4">
          <h2 className="text-xl">{group.aisle}</h2>
          <ul className="mt-2 space-y-2">
            {group.items.map((item) => (
              <li key={item.key}>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5"
                    checked={item.inCupboard}
                    onChange={() => toggle(item)}
                  />
                  <span className={item.inCupboard ? "text-[var(--muted)] line-through" : ""}>
                    <strong>{item.name}</strong> — {item.quantities.join("; ")}
                    {item.inCupboard ? " · already in cupboard" : ""}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
