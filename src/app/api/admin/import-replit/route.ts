import { importTokenAllowed } from "@/lib/import-token";
import { ImportAborted, importReplitTables } from "@/lib/replit-import";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BODY_BYTES = 30 * 1024 * 1024;

export async function POST(request: Request) {
  if (!importTokenAllowed(request.headers.get("x-import-token"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return Response.json({ error: "Import body is larger than 30 MB." }, { status: 413 });
  }
  const raw = await request.arrayBuffer();
  if (raw.byteLength > MAX_BODY_BYTES) {
    return Response.json({ error: "Import body is larger than 30 MB." }, { status: 413 });
  }
  let body: { tables?: Record<string, unknown>; dryRun?: boolean };
  try {
    body = JSON.parse(new TextDecoder().decode(raw)) as { tables?: Record<string, unknown>; dryRun?: boolean };
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }
  if (!body.tables || typeof body.tables !== "object") {
    return Response.json({ error: "Send { tables, dryRun }." }, { status: 400 });
  }
  const dryRun = body.dryRun !== false;
  try {
    const tables = await importReplitTables(body.tables, dryRun);
    return Response.json({ dryRun, tables }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    if (error instanceof ImportAborted) {
      return Response.json(
        { dryRun, aborted: true, tables: error.reports },
        { status: 400, headers: { "cache-control": "no-store" } },
      );
    }
    throw error;
  }
}
