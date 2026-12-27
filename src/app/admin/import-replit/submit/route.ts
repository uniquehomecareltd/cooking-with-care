import { redirect } from "next/navigation";
import {
  requireImportAdmin,
  requireImportAccess,
  writeImportAudit,
} from "@/lib/import-guard";
import {
  cleanDryRunMatches,
  dataFileSha256,
  MAX_FORM_BYTES,
  recordDryRunCheck,
  saveFormResult,
} from "@/lib/import-form";
import { dryRunClean, runHardenedImport } from "@/lib/import-run";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ROUTE = "POST /admin/import-replit/submit";

function textResponse(status: number, message: string) {
  return new Response(message, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store" },
  });
}

export async function POST(request: Request) {
  const admin = await requireImportAdmin(request);
  if (!admin.ok) {
    await writeImportAudit({
      route: ROUTE,
      caller: admin.caller,
      dryRun: null,
      outcome: admin.outcome,
    });
    return textResponse(admin.status, admin.status === 410 ? "Gone" : admin.status === 403 ? "Forbidden" : "Unauthorized");
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_FORM_BYTES + 64 * 1024) {
    await writeImportAudit({
      route: ROUTE,
      caller: admin.caller,
      dryRun: null,
      outcome: "payload_too_large",
    });
    return textResponse(413, "Import body is larger than 30 MB.");
  }

  const form = await request.formData();
  const intent = String(form.get("intent") ?? "");
  const dryRun = intent !== "real";
  const tokenFile = form.get("tokenFile");
  const dataFile = form.get("dataFile");
  const token =
    tokenFile instanceof File ? (await tokenFile.text()).trim() : "";

  const access = await requireImportAccess(request, token || null);
  if (!access.ok) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: access.outcome,
    });
    return access.response;
  }

  if (!(dataFile instanceof File) || dataFile.size === 0) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "missing_data_file",
    });
    const id = await saveFormResult(access.identity.sub, {
      message: "Choose a JSON data file.",
      dryRun,
    });
    redirect(`/admin/import-replit?result=${id}`);
  }
  if (dataFile.size > MAX_FORM_BYTES) {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "payload_too_large",
    });
    return textResponse(413, "Import body is larger than 30 MB.");
  }

  const bytes = new Uint8Array(await dataFile.arrayBuffer());
  const dataSha256 = dataFileSha256(bytes);
  let body: { tables?: Record<string, unknown> };
  try {
    body = JSON.parse(new TextDecoder().decode(bytes)) as { tables?: Record<string, unknown> };
  } catch {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "invalid_json",
    });
    const id = await saveFormResult(access.identity.sub, {
      message: "The data file must be JSON.",
      dryRun,
    });
    redirect(`/admin/import-replit?result=${id}`);
  }
  if (!body.tables || typeof body.tables !== "object") {
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: "invalid_body",
    });
    const id = await saveFormResult(access.identity.sub, {
      message: "The data file must contain a tables object.",
      dryRun,
    });
    redirect(`/admin/import-replit?result=${id}`);
  }

  if (!dryRun) {
    const matched = await cleanDryRunMatches(access.identity.sub, dataSha256);
    if (!matched) {
      await writeImportAudit({
        route: ROUTE,
        caller: access.caller,
        dryRun,
        outcome: "dry_run_required",
      });
      const id = await saveFormResult(access.identity.sub, {
        message: "Run a clean dry run of this same data file before importing for real.",
        dryRun,
      });
      redirect(`/admin/import-replit?result=${id}`);
    }
  }

  try {
    const result = await runHardenedImport({
      identity: access.identity,
      caller: access.caller,
      tables: body.tables,
      dryRun,
    });
    if (dryRun && result.tables) {
      await recordDryRunCheck(access.identity.sub, dataSha256, dryRunClean(result.tables) && result.status === 200);
    }
    await writeImportAudit({
      route: ROUTE,
      caller: access.caller,
      dryRun,
      outcome: result.status === 200 ? "ok" : result.aborted ? "aborted" : "error",
      tableCounts: result.tables,
    });
    const id = await saveFormResult(access.identity.sub, {
      message:
        result.status === 200
          ? dryRun
            ? "Dry run finished."
            : "Real import finished."
          : result.error ?? "Import failed.",
      dryRun,
      tables: result.tables,
    });
    redirect(`/admin/import-replit?result=${id}`);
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
