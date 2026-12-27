import { createHash } from "node:crypto";
import { sql } from "./db";
import type { TableReport } from "./replit-import";

export const DRY_RUN_WINDOW_MS = 30 * 60 * 1000;
export const MAX_FORM_BYTES = 30 * 1024 * 1024;

export function dataFileSha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export async function recordDryRunCheck(userId: string, dataSha256: string, clean: boolean): Promise<void> {
  await sql(
    `insert into replit_import_form_checks (user_id, data_sha256, clean, checked_at)
     values ($1,$2,$3, now())
     on conflict (user_id, data_sha256) do update
       set clean = excluded.clean, checked_at = now()`,
    [userId, dataSha256, clean],
  );
}

export async function cleanDryRunMatches(userId: string, dataSha256: string): Promise<boolean> {
  const rows = await sql<{ clean: boolean; checked_at: string }>(
    `select clean, checked_at
     from replit_import_form_checks
     where user_id = $1 and data_sha256 = $2`,
    [userId, dataSha256],
  );
  const row = rows[0];
  if (!row?.clean) return false;
  return Date.now() - new Date(row.checked_at).getTime() <= DRY_RUN_WINDOW_MS;
}

export async function latestCleanDryRun(userId: string): Promise<boolean> {
  const rows = await sql<{ checked_at: string }>(
    `select checked_at
     from replit_import_form_checks
     where user_id = $1 and clean = true
     order by checked_at desc
     limit 1`,
    [userId],
  );
  const checkedAt = rows[0]?.checked_at;
  if (!checkedAt) return false;
  return Date.now() - new Date(checkedAt).getTime() <= DRY_RUN_WINDOW_MS;
}

export async function saveFormResult(userId: string, payload: unknown): Promise<string> {
  const id = crypto.randomUUID();
  await sql(
    `insert into replit_import_form_results (id, user_id, payload) values ($1,$2,$3::jsonb)`,
    [id, userId, JSON.stringify(payload)],
  );
  return id;
}

export async function readFormResult(userId: string, id: string): Promise<FormResult | null> {
  const rows = await sql<{ payload: FormResult }>(
    `select payload from replit_import_form_results where id = $1 and user_id = $2`,
    [id, userId],
  );
  return rows[0]?.payload ?? null;
}

export type FormResult = {
  message: string;
  dryRun: boolean | null;
  tables?: Record<string, TableReport>;
};
