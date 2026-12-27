import { importTokenAllowed } from "@/lib/import-token";
import { importStatus } from "@/lib/replit-import";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!importTokenAllowed(request.headers.get("x-import-token"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const status = await importStatus();
  return Response.json(status, { headers: { "cache-control": "no-store" } });
}
