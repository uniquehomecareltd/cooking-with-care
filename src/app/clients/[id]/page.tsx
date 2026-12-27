import Link from "next/link";
import { notFound } from "next/navigation";
import { AxisCareReminder } from "@/components/AxisCareReminder";
import { ClientActions } from "@/components/ClientActions";
import { ClinicalBadges } from "@/components/ClinicalBadges";
import { StaffShell } from "@/components/StaffShell";
import { CONDITION_TIPS } from "@/lib/constants";
import { AXISCARE_CHECKED_NOTE, IDDSI_EXPLAINER, formatIddsiFluid, formatIddsiFood } from "@/lib/clinical";
import { getClient, listFamilyNotes, listNourishmentLogs, listRecipes } from "@/lib/queries";
import { recipeSafety, recipeScoreForClient } from "@/lib/safety";
import { mondayOf } from "@/lib/week";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();
  const recipes = await listRecipes();
  const notes = await listFamilyNotes(client.id, mondayOf());
  const logs = await listNourishmentLogs(client.id);
  const recommended = recipes
    .map((recipe) => ({ recipe, score: recipeScoreForClient(recipe, client), issues: recipeSafety(recipe, client) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return (
    <StaffShell>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {client.archivedAt && <p className="chip">Archived</p>}
          <h1 className="mt-2 text-3xl">{client.displayName}</h1>
          <p className="text-[var(--muted)]">
            Prefers {client.preferredName}
            {client.town ? ` · ${client.town}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/clients/${client.id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <Link href={`/planner/${client.id}`} className="btn btn-primary">
            Weekly plan
          </Link>
        </div>
      </div>

      <div className="mt-4">
        <ClientActions clientId={client.id} archived={Boolean(client.archivedAt)} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-xl">Safety snapshot</h2>
          <p className="mt-2">
            <strong>IDDSI food:</strong>{" "}
            {formatIddsiFood(client.iddsiFood, client)}
          </p>
          <p>
            <strong>IDDSI fluids:</strong>{" "}
            {formatIddsiFluid(client.iddsiFluid, client)}
          </p>
          {client.eatingMode && (
            <p className="mt-2">
              <strong>Eating mode:</strong> {client.eatingMode}
            </p>
          )}
          {client.saltNotes && <p className="mt-2 text-sm">{client.saltNotes}</p>}
          {client.hydrationNotes && <p className="mt-2 text-sm">{client.hydrationNotes}</p>}
          <div className="mt-3 flex flex-wrap gap-1">
            {client.conditions.map((condition) => (
              <span key={condition} className="chip">
                {condition}
              </span>
            ))}
          </div>
          <div className="mt-3">
            <ClinicalBadges client={client} />
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">{AXISCARE_CHECKED_NOTE}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{IDDSI_EXPLAINER}</p>
        </section>
        <section className="card p-5">
          <h2 className="text-xl">Preferences and care notes</h2>
          <p className="mt-2">{client.preferences || "No likes or dislikes recorded yet."}</p>
          {client.kitchenNotes && <p className="mt-2 text-sm">{client.kitchenNotes}</p>}
          {client.carePlanNotes && <p className="mt-2 text-sm text-[var(--muted)]">{client.carePlanNotes}</p>}
          <p className="mt-3 text-sm">
            Family link:{" "}
            <Link className="font-bold text-teal" href={`/family/${client.shareToken}`}>
              /family/{client.shareToken}
            </Link>
          </p>
        </section>
      </div>

      <section className="mt-4 card p-5">
        <h2 className="text-xl">Carer tips for this person</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          These notes support care. They do not set a universal calorie or protein target. Follow the
          care plan, GP or dietitian.
        </p>
        <div className="mt-3 space-y-3">
          {client.conditions.length === 0 && (
            <p className="text-sm text-[var(--muted)]">No conditions recorded. Follow the care plan.</p>
          )}
          {client.conditions.map((condition) => (
            <div key={condition}>
              <p className="font-bold">{condition}</p>
              <ul className="mt-1 list-disc pl-5 text-sm">
                {CONDITION_TIPS[condition].map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 card p-5">
        <h2 className="text-xl">Suggested recipes</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {recommended.map(({ recipe, issues }) => (
            <li key={recipe.id}>
              <Link href={`/recipes/${recipe.id}`} className="font-bold hover:text-teal">
                {recipe.title}
              </Link>
              {issues.some((issue) => issue.severity === "caution") && (
                <p className="text-sm text-[var(--warn)]">Check texture against the SALT plan.</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl">Texture and nourishment notes</h2>
          <Link href="/notes" className="text-sm font-bold text-teal">
            Open notes
          </Link>
        </div>
        {logs.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted)]">No texture or nourishment notes recorded yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {logs.slice(0, 5).map((log) => (
              <li key={log.id} className="rounded-xl bg-[var(--cream)] p-3">
                {log.loggedOn}
                {log.amountEaten ? ` · eaten ${log.amountEaten}` : ""}
                {log.textureNotes ? ` · ${log.textureNotes}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      {notes.length > 0 && (
        <section className="mt-4 card p-5">
          <h2 className="text-xl">Family notes this week</h2>
          <ul className="mt-3 space-y-2">
            {notes.map((note) => (
              <li key={note.id} className="rounded-xl bg-[var(--cream)] p-3">
                {note.note}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-4">
        <AxisCareReminder />
      </div>
    </StaffShell>
  );
}
