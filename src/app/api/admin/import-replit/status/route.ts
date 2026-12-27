import { realImportCompleted, requireImportAccess, writeImportAudit } from "@/lib/import-guard";
import { importStatus } from "@/lib/replit-import";

export const dynamic = "force-dynamic";

const ROUTE = "GET /api/admin/import-replit/status";

export async function GET(request: Request) {
  const access = await requireImportAccess(request);
  if (!access.ok) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun: null,
      outcome: access.outcome,
    });
    return access.response;
  }
  const status = await importStatus();
  const realRunCompleted = await realImportCompleted();
  await writeImportAudit({
    route: ROUTE,
    caller: access.caller,
    dryRun: null,
    outcome: "ok",
    tableCounts: status.counts,
  });
  return Response.json(
    { ...status, realRunCompleted },
    { headers: { "cache-control": "private, no-store" } },
  );
}
