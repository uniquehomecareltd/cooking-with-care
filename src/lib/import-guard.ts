import { getIdentity, requireIdentity, requireTeamRole, type VerifiedIdentity } from "../../cursor/identity";
import { sql } from "./db";
import { importTokenAllowed } from "./import-token";

export const IMPORT_EXPIRES_AT_MS = Date.parse("2027-01-03T23:59:59Z");
export const TOKEN_FAILURE_LIMIT = 5;

export type ImportCaller = {
  userId: string | null;
  email: string | null;
  ip: string;
};

export function importExpired(now = Date.now()): boolean {
  return now > IMPORT_EXPIRES_AT_MS;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export async function readCaller(request: Request): Promise<ImportCaller> {
  const identity = await getIdentity(request);
  if (!identity.verified) {
    return { userId: null, email: null, ip: clientIp(request) };
  }
  return {
    userId: identity.sub,
    email: identity.kind === "person" ? identity.email || null : null,
    ip: clientIp(request),
  };
}

export async function writeImportAudit(entry: {
  route: string;
  caller: ImportCaller;
  dryRun: boolean | null;
  outcome: string;
  tableCounts?: unknown;
}): Promise<void> {
  await sql(
    `insert into replit_import_audit (route, user_id, user_email, ip, dry_run, outcome, table_counts)
     values ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
    [
      entry.route,
      entry.caller.userId,
      entry.caller.email,
      entry.caller.ip,
      entry.dryRun,
      entry.outcome,
      entry.tableCounts == null ? null : JSON.stringify(entry.tableCounts),
    ],
  );
}

export async function tokenFailuresExceeded(ip: string): Promise<boolean> {
  const rows = await sql<{ ip_count: string; total_count: string }>(
    `select
       count(*) filter (where ip = $1)::text as ip_count,
       count(*)::text as total_count
     from replit_import_token_failures
     where created_at > now() - interval '1 hour'`,
    [ip],
  );
  const ipCount = Number(rows[0]?.ip_count ?? 0);
  const totalCount = Number(rows[0]?.total_count ?? 0);
  return ipCount >= TOKEN_FAILURE_LIMIT || totalCount >= TOKEN_FAILURE_LIMIT;
}

export async function recordTokenFailure(ip: string): Promise<void> {
  await sql("insert into replit_import_token_failures (ip) values ($1)", [ip]);
}

export function adminSession(identity: VerifiedIdentity): Response | null {
  if (identity.kind !== "person") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (identity.appVisibility === "team") {
    const admin = requireTeamRole(identity, ["admin"]);
    if (admin instanceof Response) return admin;
    return null;
  }
  if (identity.appVisibility === "private") return null;
  return Response.json({ error: "Forbidden" }, { status: 403 });
}

export async function requireImportAdmin(request: Request): Promise<
  | { ok: true; identity: VerifiedIdentity; caller: ImportCaller }
  | { ok: false; status: 401 | 403 | 410; caller: ImportCaller; outcome: string }
> {
  const caller = await readCaller(request);
  if (importExpired()) {
    return { ok: false, status: 410, caller, outcome: "expired" };
  }
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    return { ok: false, status: 401, caller, outcome: "unauthorized" };
  }
  const admin = adminSession(identity);
  if (admin) {
    return { ok: false, status: 403, caller, outcome: "forbidden" };
  }
  return {
    ok: true,
    identity,
    caller: {
      userId: identity.sub,
      email: identity.kind === "person" ? identity.email || null : null,
      ip: caller.ip,
    },
  };
}

export async function requireImportAccess(
  request: Request,
  token = request.headers.get("x-import-token"),
): Promise<
  | { ok: true; identity: VerifiedIdentity; caller: ImportCaller }
  | { ok: false; response: Response; caller: ImportCaller; outcome: string }
> {
  const caller = await readCaller(request);
  if (importExpired()) {
    return {
      ok: false,
      caller,
      outcome: "expired",
      response: Response.json({ error: "Gone" }, { status: 410 }),
    };
  }
  if (await tokenFailuresExceeded(caller.ip)) {
    return {
      ok: false,
      caller,
      outcome: "rate_limited",
      response: Response.json({ error: "Too many failed import token attempts" }, { status: 429 }),
    };
  }
  if (!importTokenAllowed(token)) {
    await recordTokenFailure(caller.ip);
    return {
      ok: false,
      caller,
      outcome: "unauthorized",
      response: Response.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    return { ok: false, caller, outcome: "unauthorized", response: identity };
  }
  const admin = adminSession(identity);
  if (admin) {
    return { ok: false, caller, outcome: "forbidden", response: admin };
  }
  return {
    ok: true,
    identity,
    caller: {
      userId: identity.sub,
      email: identity.kind === "person" ? identity.email || null : null,
      ip: caller.ip,
    },
  };
}

export async function claimRealImport(): Promise<
  { status: "claimed"; claimId: string } | { status: "completed" | "busy" }
> {
  await sql(
    `insert into replit_import_guard (id) values ('replit') on conflict (id) do nothing`,
  );
  const claimId = crypto.randomUUID();
  const claimed = await sql<{ id: string }>(
    `update replit_import_guard
     set claim_id = $1, claimed_at = now()
     where id = 'replit'
       and real_run_completed_at is null
       and (claim_id is null or claimed_at < now() - interval '30 minutes')
     returning id`,
    [claimId],
  );
  if (claimed.length > 0) return { status: "claimed", claimId };
  const state = await sql<{ real_run_completed_at: string | null }>(
    "select real_run_completed_at from replit_import_guard where id = 'replit'",
  );
  return { status: state[0]?.real_run_completed_at ? "completed" : "busy" };
}

export async function finishRealImport(claimId: string, success: boolean): Promise<void> {
  if (success) {
    await sql(
      `update replit_import_guard
       set real_run_completed_at = now(), claim_id = null, claimed_at = null
       where id = 'replit' and claim_id = $1`,
      [claimId],
    );
    return;
  }
  await sql(
    `update replit_import_guard
     set claim_id = null, claimed_at = null
     where id = 'replit' and claim_id = $1 and real_run_completed_at is null`,
    [claimId],
  );
}

export async function realImportCompleted(): Promise<boolean> {
  const rows = await sql<{ real_run_completed_at: string | null }>(
    "select real_run_completed_at from replit_import_guard where id = 'replit'",
  );
  return Boolean(rows[0]?.real_run_completed_at);
}
