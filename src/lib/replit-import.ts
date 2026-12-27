import { withTransaction, sql } from "./db";

export const IMPORT_TABLES = [
  "recipes",
  "video_meta",
  "clients",
  "meal_plans",
  "meals",
  "staff_favorites",
  "client_staff_entries",
  "user_roles",
] as const;

export type ImportTable = (typeof IMPORT_TABLES)[number];

type Row = Record<string, unknown>;

export type TableReport = {
  received: number;
  wouldInsert: number;
  wouldSkip: number;
  idRemaps: Array<{ from: string; to: string }>;
  unknownColumnsDropped: string[];
  errors: string[];
};

const KNOWN: Record<ImportTable, string[]> = {
  recipes: [
    "id", "title", "description", "image", "category", "diet_tags", "prep_minutes", "cook_minutes",
    "servings", "ingredients", "instructions", "nutrition_notes", "youtube_id", "created_at",
    "updated_at", "calories_per_serving", "protein_g", "carbs_g", "fat_g",
  ],
  video_meta: ["youtube_id", "channel", "title", "duration_seconds", "fetched_at", "unavailable"],
  clients: [
    "id", "name", "date_of_birth", "care_staff_name", "health_conditions", "allergies",
    "food_preferences", "dietary_requirements", "notes", "created_at", "updated_at",
    "daily_calorie_target", "daily_protein_target",
  ],
  meals: [
    "id", "plan_id", "day_of_week", "meal_type", "name", "description", "ingredients", "calories",
    "protein", "carbohydrates", "fat", "allergen_flags", "notes", "created_at",
  ],
  meal_plans: [
    "id", "client_id", "week_start_date", "title", "status", "reviewed_by", "reviewed_at",
    "created_at", "updated_at", "share_token",
  ],
  client_staff_entries: [
    "id", "client_id", "category", "message", "author_user_id", "author_name", "created_at",
  ],
  staff_favorites: ["staff_id", "recipe_id", "created_at"],
  user_roles: ["user_id", "role", "created_at", "updated_at", "is_admin"],
};

function text(value: unknown): string {
  return value == null ? "" : String(value);
}

function sourceId(table: ImportTable, row: Row): string {
  if (table === "video_meta") return text(row.youtube_id);
  if (table === "staff_favorites") return `${text(row.staff_id)}:${text(row.recipe_id)}`;
  if (table === "user_roles") return text(row.user_id);
  return text(row.id);
}

function parseJson(value: unknown): unknown {
  if (typeof value !== "string") return value ?? null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  return value;
}

function asArray(value: unknown): unknown[] {
  const parsed = parseJson(value);
  if (Array.isArray(parsed)) return parsed;
  if (parsed == null || parsed === "") return [];
  return [parsed];
}

function emptyReport(): TableReport {
  return {
    received: 0,
    wouldInsert: 0,
    wouldSkip: 0,
    idRemaps: [],
    unknownColumnsDropped: [],
    errors: [],
  };
}

function droppedColumns(table: ImportTable, row: Row): string[] {
  const known = new Set(KNOWN[table]);
  return Object.keys(row).filter((key) => !known.has(key));
}

type PlannerState = {
  imported: Set<string>;
  taken: Record<string, Set<string>>;
  recipeMap: Map<string, string>;
  planMap: Map<string, string>;
  legacyClientMap: Map<string, string>;
};

function key(table: string, id: string) {
  return `${table}:${id}`;
}

async function loadState(q: typeof sql): Promise<PlannerState> {
  const maps = await q<{ source_table: string; source_id: string; target_id: string }>(
    "select source_table, source_id, target_id from replit_import_map",
  );
  const imported = new Set(maps.map((row) => key(row.source_table, row.source_id)));
  const recipeMap = new Map(
    maps.filter((row) => row.source_table === "recipes").map((row) => [row.source_id, row.target_id]),
  );
  const planMap = new Map(
    maps.filter((row) => row.source_table === "meal_plans").map((row) => [row.source_id, row.target_id]),
  );
  const legacyClientMap = new Map(
    maps.filter((row) => row.source_table === "clients").map((row) => [row.source_id, row.target_id]),
  );
  const taken: Record<string, Set<string>> = {};
  for (const table of ["recipes", "video_meta", "legacy_replit_clients", "meal_plans", "meals", "client_staff_entries", "legacy_replit_user_roles"]) {
    const idColumn = table === "video_meta" ? "youtube_id" : table === "legacy_replit_user_roles" ? "user_id" : "id";
    const rows = await q<{ id: string }>(`select ${idColumn} as id from ${table}`);
    taken[table] = new Set(rows.map((row) => String(row.id)));
  }
  return { imported, taken, recipeMap, planMap, legacyClientMap };
}

function chooseId(state: PlannerState, table: string, preferred: string, prefix: string): { id: string; remapped: boolean } {
  const set = state.taken[table] ?? new Set<string>();
  state.taken[table] = set;
  if (preferred && !set.has(preferred)) {
    set.add(preferred);
    return { id: preferred, remapped: false };
  }
  let next = `${prefix}-${preferred || "row"}`;
  let n = 2;
  while (set.has(next)) {
    next = `${prefix}-${preferred || "row"}-${n}`;
    n += 1;
  }
  set.add(next);
  return { id: next, remapped: true };
}

export async function importReplitTables(
  tables: Record<string, unknown>,
  dryRun: boolean,
): Promise<Record<string, TableReport>> {
  const reports: Record<string, TableReport> = {};
  for (const name of Object.keys(tables)) {
    if (!IMPORT_TABLES.includes(name as ImportTable)) {
      reports[name] = { ...emptyReport(), errors: [`Unknown table ${name}`] };
    }
  }

  const run = async (q: typeof sql) => {
    const state = await loadState(q);
    for (const table of IMPORT_TABLES) {
      const rows = Array.isArray(tables[table]) ? (tables[table] as Row[]) : [];
      const report = emptyReport();
      report.received = rows.length;
      if (tables[table] != null && !Array.isArray(tables[table])) {
        report.errors.push("Table payload must be an array of rows");
        reports[table] = report;
        continue;
      }
      for (const row of rows) {
        if (!row || typeof row !== "object") {
          report.errors.push("Row must be an object");
          continue;
        }
        const dropped = droppedColumns(table, row);
        for (const column of dropped) {
          if (!report.unknownColumnsDropped.includes(column)) report.unknownColumnsDropped.push(column);
        }
        const id = sourceId(table, row);
        if (!id) {
          report.errors.push("Row is missing its source id");
          continue;
        }
        if (state.imported.has(key(table, id))) {
          report.wouldSkip += 1;
          continue;
        }
        try {
          await insertRow(q, state, table, row, id, dryRun, report);
          state.imported.add(key(table, id));
          report.wouldInsert += 1;
        } catch (error) {
          report.errors.push(error instanceof Error ? error.message : "Import failed");
        }
      }
      reports[table] = report;
    }
    return reports;
  };

  if (dryRun) return run(sql);
  return withTransaction(async (q) => {
    const reports = await run(q as typeof sql);
    const failed = Object.values(reports).some((report) => report.errors.length > 0);
    if (failed) {
      throw new ImportAborted(reports);
    }
    await resetIdSequences(q as typeof sql);
    return reports;
  });
}

export class ImportAborted extends Error {
  reports: Record<string, TableReport>;
  constructor(reports: Record<string, TableReport>) {
    super("Import aborted because one or more rows failed");
    this.reports = reports;
  }
}

async function insertRow(
  q: typeof sql,
  state: PlannerState,
  table: ImportTable,
  row: Row,
  id: string,
  dryRun: boolean,
  report: TableReport,
) {
  if (table === "recipes") {
    const chosen = chooseId(state, "recipes", id, "replit-recipe");
    if (chosen.remapped) report.idRemaps.push({ from: id, to: chosen.id });
    state.recipeMap.set(id, chosen.id);
    if (dryRun) return;
    const ingredients = asArray(row.ingredients).map((item) => {
      if (item && typeof item === "object") return item;
      return { name: String(item), quantity: "", aisle: "Cupboard" };
    });
    const method = asArray(row.instructions).map((item) => String(item));
    const dietTags = asArray(row.diet_tags).map((item) => String(item));
    await q(
      `insert into recipes (
        id, title, category, summary, prep_minutes, cook_minutes, servings, ingredients, method,
        allergens, diet_tags, condition_tags, image_path, image_credit, is_seed, is_favourite,
        replit_source_id, youtube_id, nutrition_notes, calories_per_serving, protein_g, carbs_g, fat_g,
        created_at, updated_at
      ) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,'[]'::jsonb,$10::jsonb,'[]'::jsonb,$11,'',false,false,$12,$13,$14,$15,$16,$17,$18,coalesce($19::timestamptz, now()), coalesce($20::timestamptz, now()))`,
      [
        chosen.id,
        text(row.title) || "Untitled recipe",
        text(row.category) || "Dinner",
        text(row.description),
        Number(row.prep_minutes ?? 0) || 0,
        Number(row.cook_minutes ?? 0) || 0,
        Number(row.servings ?? 1) || 1,
        JSON.stringify(ingredients),
        JSON.stringify(method),
        JSON.stringify(dietTags),
        text(row.image) || null,
        id,
        text(row.youtube_id) || null,
        text(row.nutrition_notes) || null,
        text(row.calories_per_serving) || null,
        text(row.protein_g) || null,
        text(row.carbs_g) || null,
        text(row.fat_g) || null,
        row.created_at ?? null,
        row.updated_at ?? null,
      ],
    );
    await remember(q, table, id, "recipes", chosen.id);
    return;
  }

  if (table === "video_meta") {
    const chosen = chooseId(state, "video_meta", id, "replit-video");
    if (chosen.remapped) report.idRemaps.push({ from: id, to: chosen.id });
    if (dryRun) return;
    await q(
      `insert into video_meta (youtube_id, replit_source_id, channel, title, duration_seconds, fetched_at, unavailable)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        chosen.id,
        id,
        text(row.channel) || null,
        text(row.title) || null,
        row.duration_seconds == null ? null : Number(row.duration_seconds),
        row.fetched_at ?? null,
        Boolean(row.unavailable),
      ],
    );
    await remember(q, table, id, "video_meta", chosen.id);
    return;
  }

  if (table === "clients") {
    const chosen = chooseId(state, "legacy_replit_clients", `legacy-${id}`, "legacy-client");
    if (chosen.remapped || chosen.id !== id) report.idRemaps.push({ from: id, to: chosen.id });
    state.legacyClientMap.set(id, chosen.id);
    if (dryRun) return;
    await q(
      `insert into legacy_replit_clients (
        id, replit_source_id, name, date_of_birth, care_staff_name, health_conditions, allergies,
        food_preferences, dietary_requirements, notes, daily_calorie_target, daily_protein_target,
        created_at, updated_at, raw
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb)`,
      [
        chosen.id,
        id,
        text(row.name) || null,
        text(row.date_of_birth) || null,
        text(row.care_staff_name) || null,
        text(row.health_conditions) || null,
        text(row.allergies) || null,
        text(row.food_preferences) || null,
        text(row.dietary_requirements) || null,
        text(row.notes) || null,
        text(row.daily_calorie_target) || null,
        text(row.daily_protein_target) || null,
        row.created_at ?? null,
        row.updated_at ?? null,
        JSON.stringify(row),
      ],
    );
    await remember(q, table, id, "legacy_replit_clients", chosen.id);
    return;
  }

  if (table === "meal_plans") {
    const chosen = chooseId(state, "meal_plans", id, "replit-plan");
    if (chosen.remapped) report.idRemaps.push({ from: id, to: chosen.id });
    state.planMap.set(id, chosen.id);
    const clientSource = text(row.client_id);
    const legacyClientId = clientSource ? state.legacyClientMap.get(clientSource) ?? null : null;
    if (clientSource && !legacyClientId) throw new Error(`Legacy client ${clientSource} was not imported`);
    if (dryRun) return;
    await q(
      `insert into meal_plans (
        id, replit_source_id, client_id, legacy_client_id, week_start_date, title, status,
        reviewed_by, reviewed_at, share_token, created_at, updated_at
      ) values ($1,$2,null,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        chosen.id,
        id,
        legacyClientId,
        row.week_start_date ?? null,
        text(row.title) || null,
        text(row.status) || null,
        text(row.reviewed_by) || null,
        row.reviewed_at ?? null,
        text(row.share_token) || null,
        row.created_at ?? null,
        row.updated_at ?? null,
      ],
    );
    await remember(q, table, id, "meal_plans", chosen.id);
    return;
  }

  if (table === "meals") {
    const chosen = chooseId(state, "meals", id, "replit-meal");
    if (chosen.remapped) report.idRemaps.push({ from: id, to: chosen.id });
    const planSource = text(row.plan_id);
    const planId = planSource ? state.planMap.get(planSource) ?? null : null;
    if (planSource && !planId) throw new Error(`Meal plan ${planSource} was not imported`);
    if (dryRun) return;
    await q(
      `insert into meals (
        id, replit_source_id, plan_id, day_of_week, meal_type, name, description, ingredients,
        calories, protein, carbohydrates, fat, allergen_flags, notes, created_at
      ) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13::jsonb,$14,$15)`,
      [
        chosen.id,
        id,
        planId,
        text(row.day_of_week) || null,
        text(row.meal_type) || null,
        text(row.name) || null,
        text(row.description) || null,
        JSON.stringify(parseJson(row.ingredients)),
        text(row.calories) || null,
        text(row.protein) || null,
        text(row.carbohydrates) || null,
        text(row.fat) || null,
        JSON.stringify(parseJson(row.allergen_flags)),
        text(row.notes) || null,
        row.created_at ?? null,
      ],
    );
    await remember(q, table, id, "meals", chosen.id);
    return;
  }

  if (table === "staff_favorites") {
    const recipeId = state.recipeMap.get(text(row.recipe_id));
    if (!recipeId) throw new Error(`Favourite recipe ${text(row.recipe_id)} was not imported`);
    if (dryRun) return;
    await q(
      `insert into staff_favorites (staff_id, recipe_id, replit_source_id, created_at)
       values ($1,$2,$3,$4)
       on conflict (staff_id, recipe_id) do nothing`,
      [text(row.staff_id), recipeId, id, row.created_at ?? null],
    );
    await remember(q, table, id, "staff_favorites", `${text(row.staff_id)}:${recipeId}`);
    return;
  }

  if (table === "client_staff_entries") {
    const chosen = chooseId(state, "client_staff_entries", id, "replit-entry");
    if (chosen.remapped) report.idRemaps.push({ from: id, to: chosen.id });
    const clientSource = text(row.client_id);
    const legacyClientId = clientSource ? state.legacyClientMap.get(clientSource) ?? null : null;
    if (clientSource && !legacyClientId) throw new Error(`Legacy client ${clientSource} was not imported`);
    if (dryRun) return;
    await q(
      `insert into client_staff_entries (
        id, replit_source_id, client_id, legacy_client_id, category, message, author_user_id, author_name, created_at
      ) values ($1,$2,null,$3,$4,$5,$6,$7,$8)`,
      [
        chosen.id,
        id,
        legacyClientId,
        text(row.category) || null,
        text(row.message) || null,
        text(row.author_user_id) || null,
        text(row.author_name) || null,
        row.created_at ?? null,
      ],
    );
    await remember(q, table, id, "client_staff_entries", chosen.id);
    return;
  }

  const chosen = chooseId(state, "legacy_replit_user_roles", id, "replit-role");
  if (chosen.remapped) report.idRemaps.push({ from: id, to: chosen.id });
  if (dryRun) return;
  await q(
    `insert into legacy_replit_user_roles (user_id, replit_source_id, role, is_admin, created_at, updated_at, raw)
     values ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
    [
      chosen.id,
      id,
      text(row.role) || null,
      row.is_admin == null ? null : Boolean(row.is_admin),
      row.created_at ?? null,
      row.updated_at ?? null,
      JSON.stringify(row),
    ],
  );
  await remember(q, table, id, "legacy_replit_user_roles", chosen.id);
}

async function remember(
  q: typeof sql,
  sourceTable: string,
  sourceIdValue: string,
  targetTable: string,
  targetId: string,
) {
  await q(
    `insert into replit_import_map (source_table, source_id, target_table, target_id)
     values ($1,$2,$3,$4)
     on conflict (source_table, source_id) do nothing`,
    [sourceTable, sourceIdValue, targetTable, targetId],
  );
}

async function resetIdSequences(q: typeof sql) {
  const sequences = await q<{ sequence_name: string; table_name: string; column_name: string }>(
    `select
       seq.relname as sequence_name,
       tbl.relname as table_name,
       attr.attname as column_name
     from pg_class seq
     join pg_depend dep on dep.objid = seq.oid and dep.deptype = 'a'
     join pg_class tbl on tbl.oid = dep.refobjid
     join pg_attribute attr on attr.attrelid = tbl.oid and attr.attnum = dep.refobjsubid
     where seq.relkind = 'S'`,
  );
  for (const sequence of sequences) {
    const table = sequence.table_name.replace(/[^a-z0-9_]/gi, "");
    const column = sequence.column_name.replace(/[^a-z0-9_]/gi, "");
    const name = sequence.sequence_name.replace(/[^a-z0-9_]/gi, "");
    if (!table || !column || !name) continue;
    await q(
      `select setval($1, coalesce((select max(${column}) from ${table}), 1), true)`,
      [name],
    );
  }
}

export async function importStatus() {
  const tables = [
    "clients",
    "recipes",
    "video_meta",
    "meals",
    "meal_plans",
    "staff_favorites",
    "client_staff_entries",
    "legacy_replit_clients",
    "legacy_replit_user_roles",
    "replit_import_map",
  ];
  const counts: Record<string, number> = {};
  for (const table of tables) {
    const rows = await sql<{ count: string }>(`select count(*)::text as count from ${table}`);
    counts[table] = Number(rows[0]?.count ?? 0);
  }
  return { counts, sequencesReset: false, note: "These tables use text ids, so there are no id sequences to reset." };
}
