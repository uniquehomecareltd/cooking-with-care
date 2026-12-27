import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
  dbReady?: Promise<void>;
};

async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  const building =
    process.env.npm_lifecycle_event === "build" ||
    process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error(
      "DATABASE_URL is not set: declare the database in cursor-app.json and publish again",
    );
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  await ready();
  return query<T>(text, params);
}

export async function sqlUnsafe<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  return query<T>(text, params);
}

type QueryFn = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

export async function withTransaction<T>(fn: (q: QueryFn) => Promise<T>): Promise<T> {
  await ready();
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    const client = await cache.dbPool.connect();
    try {
      await client.query("begin");
      const result = await fn(async (text, params = []) => (await client.query(text, params)).rows);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
  const db = await cache.dbLocal;
  if (!db) throw new Error("Local database is not ready");
  return db.transaction(async (tx) =>
    fn(async (text, params = []) => (await tx.query(text, params)).rows as never),
  );
}

async function migrateLocal(db: PGlite): Promise<void> {
  await db.exec("create table if not exists schema_migrations (name text primary key)");
  const done = new Set(
    (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
  );
  const files = (await readdir("migrations").catch(() => []))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files.filter((f) => !done.has(f))) {
    const migration = await readFile(path.join("migrations", file), "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(migration);
      await tx.query("insert into schema_migrations (name) values ($1)", [file]);
    });
  }
}

async function migratePostgres(): Promise<void> {
  cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
  await cache.dbPool.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set(
    (await cache.dbPool.query<{ name: string }>("select name from schema_migrations")).rows.map(
      (r) => r.name,
    ),
  );
  const files = (await readdir("migrations").catch(() => []))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files.filter((f) => !done.has(f))) {
    const migration = await readFile(path.join("migrations", file), "utf8");
    const client = await cache.dbPool.connect();
    try {
      await client.query("begin");
      await client.query(migration);
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(
    process.env.VITEST || process.env.NODE_ENV === "production" ? undefined : ".pglite",
  );
  try {
    await migrateLocal(db);
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

async function ready(): Promise<void> {
  cache.dbReady ??= (async () => {
    if (databaseUrl !== "") {
      await migratePostgres();
    } else {
      cache.dbLocal ??= startLocal().catch((error: unknown) => {
        cache.dbLocal = undefined;
        throw error;
      });
      await cache.dbLocal;
    }
    const { seedIfEmpty } = await import("./seed");
    await seedIfEmpty();
  })().catch((error: unknown) => {
    cache.dbReady = undefined;
    throw error;
  });
  await cache.dbReady;
}
