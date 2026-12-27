import Link from "next/link";
import { AxisCareReminder } from "@/components/AxisCareReminder";
import { EmptyState } from "@/components/EmptyState";
import { RecipeImage } from "@/components/RecipeImage";
import { StaffShell } from "@/components/StaffShell";
import { dashboardData } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TILES = [
  { href: "/recipes", title: "Recipes", text: "Browse comforting British care-kitchen dishes." },
  { href: "/finder", title: "What can I make?", text: "Match recipes to the kitchen, including 15-minute rescue." },
  { href: "/dementia", title: "Dementia eating modes", text: "Finger foods, Lancashire comfort dishes and plating tips." },
  { href: "/planner", title: "Weekly meal plans", text: "Plan Monday to Sunday, then print a large menu." },
  { href: "/clients", title: "Client profiles", text: "Add real clients with allergies, IDDSI and care notes." },
  { href: "/notes", title: "Texture & nourishment", text: "Record what was served, eaten and drunk on real visits." },
  { href: "/family", title: "Family portal", text: "Share a large-print weekly view with families." },
  { href: "/hall-of-fame", title: "Carer Kitchen Hall of Fame", text: "Celebrate real Unique Homecare team dishes and photos." },
  { href: "/guide", title: "Eating & drinking well", text: "Hydration, food safety and AxisCare logging." },
];

export default async function DashboardPage() {
  const data = await dashboardData();
  return (
    <StaffShell>
      <section className="overflow-hidden rounded-[1.4rem] bg-[var(--teal-dark)] text-white">
        <div className="grid gap-0 md:grid-cols-[1.2fr_0.8fr]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ddd8]">
              Unique Homecare Services Ltd · Lancashire
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl">Cooking with Care by Unique Homecare</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#e7f4f2]">
              Cooking with Care is a Unique Homecare service supporting clients to eat and drink well
              at home. Plan familiar meals, check allergies and texture, and share a clear weekly
              menu with families.
            </p>
            <div className="mt-4">
              <Link href="/clients/new" className="btn btn-secondary">
                + Add Client
              </Link>
            </div>
          </div>
          <div className="min-h-48">
            <RecipeImage
              src="/photos/fruit-crumble.jpg"
              alt="Andrew's homemade fruit crumble"
              category="Puddings"
            />
          </div>
        </div>
      </section>

      <div className="mt-5">
        <AxisCareReminder />
      </div>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((tile) => (
          <Link key={tile.href} href={tile.href} className="card p-5 hover:border-teal">
            <h2 className="text-xl">{tile.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{tile.text}</p>
          </Link>
        ))}
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl">Andrew&apos;s Cooking with Care dishes</h2>
            <Link href="/hall-of-fame" className="text-sm font-bold text-teal">
              Hall of Fame
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.featured.map((recipe) => (
              <Link key={recipe.id} href={`/recipes/${recipe.id}`} className="overflow-hidden rounded-xl border border-[var(--line)]">
                <div className="h-28">
                  <RecipeImage src={recipe.imagePath} alt={recipe.title} category={recipe.category} />
                </div>
                <div className="p-3">
                  <p className="font-bold">{recipe.title}</p>
                  <p className="text-xs text-[var(--muted)]">{recipe.imageCredit}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl">Clients this week</h2>
            <Link href="/clients/new" className="text-sm font-bold text-teal">
              + Add Client
            </Link>
          </div>
          {data.clients.length === 0 ? (
            <EmptyState
              title="No clients added yet"
              text="Add the first real client to start meal plans, shopping lists, texture notes and family sharing."
            />
          ) : (
            <ul className="mt-3 divide-y divide-[var(--line)]">
              {data.clients.map((client) => (
                <li key={client.id} className="py-3">
                  <Link href={`/clients/${client.id}`} className="font-bold hover:text-teal">
                    {client.displayName}
                  </Link>
                  <p className="text-sm text-[var(--muted)]">
                    {client.conditions.join(" · ") || "No conditions recorded"}
                    {client.town ? ` · ${client.town}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {data.warningClients.length > 0 && (
            <p className="mt-3 rounded-xl bg-[var(--warn-bg)] p-3 text-sm text-[var(--warn)]">
              {data.warningClients.length} meal plan{data.warningClients.length === 1 ? "" : "s"} have
              allergy or texture warnings to review.
            </p>
          )}
        </div>
      </section>
    </StaffShell>
  );
}
