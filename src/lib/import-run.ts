import {
  claimRealImport,
  finishRealImport,
  type ImportCaller,
} from "./import-guard";
import { ImportAborted, importReplitTables, type TableReport } from "./replit-import";
import type { VerifiedIdentity } from "../../cursor/identity";

export type ImportRunResult = {
  status: number;
  dryRun: boolean;
  tables?: Record<string, TableReport>;
  error?: string;
  aborted?: boolean;
};

export async function runHardenedImport(options: {
  identity: VerifiedIdentity;
  caller: ImportCaller;
  tables: Record<string, unknown>;
  dryRun: boolean;
}): Promise<ImportRunResult> {
  const { identity, tables, dryRun } = options;
  if (!dryRun && identity.stage === "preview") {
    return { status: 403, dryRun, error: "Real imports run on the live app only." };
  }
  let claimId: string | null = null;
  if (!dryRun) {
    const claim = await claimRealImport();
    if (claim.status !== "claimed") {
      return {
        status: 409,
        dryRun,
        error:
          claim.status === "completed"
            ? "A real import has already completed."
            : "A real import is already running.",
      };
    }
    claimId = claim.claimId;
  }
  try {
    const reports = await importReplitTables(tables, dryRun);
    if (claimId) await finishRealImport(claimId, true);
    return { status: 200, dryRun, tables: reports };
  } catch (error) {
    if (claimId) await finishRealImport(claimId, false);
    if (error instanceof ImportAborted) {
      return { status: 400, dryRun, aborted: true, tables: error.reports, error: "Import aborted." };
    }
    throw error;
  }
}

export function dryRunClean(tables: Record<string, TableReport> | undefined): boolean {
  if (!tables) return false;
  return Object.values(tables).every((report) => report.errors.length === 0);
}
