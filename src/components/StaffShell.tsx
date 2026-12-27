"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/recipes", label: "Recipes" },
  { href: "/finder", label: "Find" },
  { href: "/dementia", label: "Care" },
  { href: "/planner", label: "Plans" },
  { href: "/clients", label: "Clients" },
  { href: "/notes", label: "Notes" },
  { href: "/family", label: "Family" },
  { href: "/hall-of-fame", label: "Fame" },
  { href: "/guide", label: "Guide" },
];

const DESKTOP_LABELS: Record<string, string> = {
  "/": "Home",
  "/recipes": "Recipes",
  "/finder": "What can I make?",
  "/dementia": "Dementia modes",
  "/planner": "Meal plans",
  "/clients": "Clients",
  "/notes": "Notes",
  "/family": "Family",
  "/hall-of-fame": "Hall of Fame",
  "/guide": "Guide",
};

export function StaffShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen pb-32 md:pb-8">
      <header className="no-print sticky top-0 z-20 border-b border-[var(--line)] bg-[rgba(246,240,228,0.94)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Unique Homecare</p>
            <p className="display truncate text-lg leading-tight">Cooking with Care</p>
          </Link>
          <Link href="/family" className="btn btn-secondary text-sm">
            Family view
          </Link>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 pb-3 md:flex">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 text-sm font-bold ${
                  active ? "bg-teal text-white" : "text-[var(--muted)] hover:bg-white"
                }`}
              >
                {DESKTOP_LABELS[link.href]}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5">{children}</main>
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[#fffdf8] md:hidden">
        <div className="grid grid-cols-5 gap-1 px-2 py-2">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-2 py-2 text-center text-xs font-bold ${
                  active ? "bg-teal text-white" : "text-[var(--muted)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
