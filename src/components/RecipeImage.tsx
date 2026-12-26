"use client";

import { useState } from "react";
import type { RecipeCategory } from "@/lib/types";

const PALETTE: Record<RecipeCategory, [string, string, string]> = {
  Breakfast: ["#f4d7a1", "#c9842a", "#fff8ea"],
  Lunch: ["#d7e8c8", "#4f7d45", "#f4faef"],
  Dinner: ["#f0c9b0", "#b4532a", "#fff4ec"],
  Soups: ["#f3d2a0", "#c26a1a", "#fff6e8"],
  Snacks: ["#ead7f0", "#7a4d86", "#fbf4fd"],
  "Nourishing Drinks": ["#cfe4ea", "#2f6f80", "#f2fafb"],
  Puddings: ["#f3d0d6", "#a33b55", "#fff4f6"],
};

export function RecipeImage({
  src,
  alt,
  category,
  className = "",
}: {
  src?: string | null;
  alt: string;
  category: RecipeCategory;
  className?: string;
}) {
  const [failed, setFailed] = useState(!src);
  if (failed || !src) {
    return <RecipeArt category={category} title={alt} className={className} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`h-full w-full object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}

export function RecipeArt({
  category,
  title,
  className = "",
}: {
  category: RecipeCategory;
  title: string;
  className?: string;
}) {
  const [bg, accent, plate] = PALETTE[category];
  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={title}
      className={`h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="320" height="200" fill={bg} />
      <circle cx="160" cy="108" r="62" fill={plate} />
      <circle cx="160" cy="108" r="46" fill={accent} opacity="0.85" />
      <ellipse cx="160" cy="168" rx="78" ry="10" fill="#000" opacity="0.08" />
      <text
        x="160"
        y="34"
        textAnchor="middle"
        fill="#24302c"
        fontSize="16"
        fontFamily="Georgia, serif"
      >
        {category}
      </text>
    </svg>
  );
}
