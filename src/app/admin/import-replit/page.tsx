import { headers } from "next/headers";
import { forbidden, unauthorized } from "next/navigation";
import { getIdentity } from "../../../../cursor/identity";
import { adminSession, importExpired, realImportCompleted } from "@/lib/import-guard";
import { latestCleanDryRun, readFormResult } from "@/lib/import-form";
import { importStatus } from "@/lib/replit-import";
import type { TableReport } from "@/lib/replit-import";

export const dynamic = "force-dynamic";

export default async function ImportReplitPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  if (importExpired()) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="display text-3xl">Import unavailable</h1>
        <p>This import page closed after 3 January 2027.</p>
      </main>
    );
  }

  const identity = await getIdentity(await headers());
  if (!identity.verified) unauthorized();
  if (adminSession(identity)) forbidden();

  const status = await importStatus();
  const realDone = await realImportCompleted();
  const canImportReal = !realDone && (await latestCleanDryRun(identity.sub));
  const resultId = (await searchParams).result;
  const result = resultId ? await readFormResult(identity.sub, resultId) : null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Manager import</p>
      <h1 className="display mt-1 text-3xl">Import from the old app</h1>
      <p className="mt-2 text-[var(--muted)]">
        Choose the token file and the JSON data file. A dry run checks the file and writes nothing.
        A real import is allowed only after a clean dry run of that same data file.
      </p>

      {result ? (
        <section className="card mt-5 p-4">
          <h2 className="text-xl">{result.message}</h2>
          {result.tables ? <ReportTable tables={result.tables} dryRun={result.dryRun !== false} /> : null}
        </section>
      ) : null}

      <form
        className="card mt-5 grid gap-4 p-4"
        method="post"
        action="/admin/import-replit/submit"
        encType="multipart/form-data"
      >
        <label className="grid gap-1">
          <span className="font-bold">Import token file</span>
          <input className="field" type="file" name="tokenFile" accept=".txt,text/plain" required />
        </label>
        <label className="grid gap-1">
          <span className="font-bold">Data file</span>
          <input className="field" type="file" name="dataFile" accept=".json,application/json" required />
        </label>
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-secondary" type="submit" name="intent" value="dry">
            Check (dry run)
          </button>
          <button className="btn btn-primary" type="submit" name="intent" value="real" disabled={!canImportReal}>
            Import for real
          </button>
        </div>
        {!canImportReal ? (
          <p className="text-sm text-[var(--muted)]">
            {realDone
              ? "A real import has already completed."
              : "Import for real stays off until a clean dry run of the data file finishes."}
          </p>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            Choose the same data file again, then import for real. The dry run must be from the last 30 minutes.
          </p>
        )}
      </form>

      <section className="card mt-5 p-4">
        <h2 className="text-xl">Current row counts</h2>
        <ul className="mt-3 grid gap-1">
          {Object.entries(status.counts).map(([table, count]) => (
            <li key={table}>
              {table}: {count}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function ReportTable({
  tables,
  dryRun,
}: {
  tables: Record<string, TableReport>;
  dryRun: boolean;
}) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            <th className="py-1 pr-3">Table</th>
            <th className="py-1 pr-3">Received</th>
            <th className="py-1 pr-3">{dryRun ? "Would insert" : "Inserted"}</th>
            <th className="py-1 pr-3">Skipped</th>
            <th className="py-1 pr-3">Id remaps</th>
            <th className="py-1 pr-3">Unknown columns dropped</th>
            <th className="py-1">Errors</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(tables).map(([table, report]) => (
            <tr key={table} className="border-t border-[var(--line)] align-top">
              <td className="py-2 pr-3">{table}</td>
              <td className="py-2 pr-3">{report.received}</td>
              <td className="py-2 pr-3">{report.wouldInsert}</td>
              <td className="py-2 pr-3">{report.wouldSkip}</td>
              <td className="py-2 pr-3">
                {report.idRemaps.length === 0
                  ? "None"
                  : report.idRemaps.map((remap) => `${remap.from} → ${remap.to}`).join(", ")}
              </td>
              <td className="py-2 pr-3">
                {report.unknownColumnsDropped.length === 0 ? "None" : report.unknownColumnsDropped.join(", ")}
              </td>
              <td className="py-2">{report.errors.length === 0 ? "None" : report.errors.join("; ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
