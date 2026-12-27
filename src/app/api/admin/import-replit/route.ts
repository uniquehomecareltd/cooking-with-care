import { requireImportAccess, writeImportAudit } from "@/lib/import-guard";
import { runHardenedImport } from "@/lib/import-run";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BODY_BYTES = 30 * 1024 * 1024;
const ROUTE = "POST /api/admin/import-replit";

export async function POST(request: Request) {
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

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun: null,
      outcome: "payload_too_large",
    });
    return Response.json({ error: "Import body is larger than 30 MB." }, { status: 413 });
  }
  const raw = await request.arrayBuffer();
  if (raw.byteLength > MAX_BODY_BYTES) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun: null,
      outcome: "payload_too_large",
    });
    return Response.json({ error: "Import body is larger than 30 MB." }, { status: 413 });
  }
  let body: { tables?: Record<string, unknown>; dryRun?: boolean };
  try {
    body = JSON.parse(new TextDecoder().decode(raw)) as { tables?: Record<string, unknown>; dryRun?: boolean };
  } catch {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun: null,
      outcome: "invalid_json",
    });
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }
  if (!body.tables || typeof body.tables !== "object") {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun: null,
      outcome: "invalid_body",
    });
    return Response.json({ error: "Send { tables, dryRun }." }, { status: 400 });
  }
  const dryRun = body.dryRun !== false;
  try {
    const result = await runHardenedImport({
      identity: access.identity,
      caller: access.caller,
      tables: body.tables,
      dryRun,
    });
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome:
        result.status === 200
          ? "ok"
          : result.aborted
            ? "aborted"
            : result.status === 409
              ? result.error?.includes("already completed")
                ? "already_imported"
                : "import_in_progress"
              : result.status === 403
                ? "preview_blocked"
                : "error",
      tableCounts: result.tables,
    });
    if (result.status !== 200) {
      return Response.json(
        result.aborted
          ? { dryRun, aborted: true, tables: result.tables }
          : { error: result.error },
        { status: result.status, headers: { "cache-control": "private, no-store" } },
      );
    }
    return Response.json({ dryRun, tables: result.tables }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "error",
    });
    throw error;
  }
}
