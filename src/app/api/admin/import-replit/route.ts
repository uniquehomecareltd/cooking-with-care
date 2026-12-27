import { requireImportAccess, claimRealImport, finishRealImport, writeImportAudit } from "@/lib/import-guard";
import { ImportAborted, importReplitTables } from "@/lib/replit-import";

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
  let claimId: string | null = null;
  if (!dryRun && access.identity.stage === "preview") {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "preview_blocked",
    });
    return Response.json({ error: "Real imports run on the live app only." }, { status: 403 });
  }
  if (!dryRun) {
    const claim = await claimRealImport();
    if (claim.status !== "claimed") {
      await writeImportAudit({
        route: ROUTE,
        caller: access.caller,
        dryRun,
        outcome: claim.status === "completed" ? "already_imported" : "import_in_progress",
      });
      return Response.json(
        { error: claim.status === "completed" ? "A real import has already completed." : "A real import is already running." },
        { status: 409 },
      );
    }
    claimId = claim.claimId;
  }
  try {
    const tables = await importReplitTables(body.tables, dryRun);
    if (claimId) await finishRealImport(claimId, true);
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "ok",
      tableCounts: tables,
    });
    return Response.json({ dryRun, tables }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    if (claimId) await finishRealImport(claimId, false);
    if (error instanceof ImportAborted) {
      await writeImportAudit({
        route: ROUTE,
        caller: access.caller,
        dryRun,
        outcome: "aborted",
        tableCounts: error.reports,
      });
      return Response.json(
        { dryRun, aborted: true, tables: error.reports },
        { status: 400, headers: { "cache-control": "private, no-store" } },
      );
    }
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "error",
    });
    throw error;
  }
}
