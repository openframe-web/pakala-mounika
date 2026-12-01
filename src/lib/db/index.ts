import "server-only";
import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { seed } from "./seed";
import { syncDefaultPhotos } from "./default-photos";

export type DB = NodePgDatabase<typeof schema>;

/**
 * Database connection.
 * - Production: set DATABASE_URL to a Postgres connection string
 *   (Supabase → Project settings → Database → Connection string).
 * - Local development: with no DATABASE_URL, an embedded Postgres (PGlite)
 *   is stored in ./data/pglite so the store works out of the box.
 * Migrations in ./drizzle run automatically on first use, then the catalogue
 * is seeded if the database is empty.
 */
const g = globalThis as unknown as { __dbPromise?: Promise<DB> };

async function connect(): Promise<DB> {
  const migrationsFolder = path.join(process.cwd(), "drizzle");
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.DATABASE_POOL_MAX ?? 5),
      ssl: process.env.DATABASE_SSL === "false" ? undefined : { rejectUnauthorized: false },
    });
    const db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder });
    await seed(db);
    await syncDefaultPhotos(db);
    return db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  // Serverless hosts (e.g. Vercel) only allow writes in /tmp. Data stored there is
// temporary — set DATABASE_URL for a real deployment.
  const dir =
    process.env.PGLITE_DIR ?? (process.env.VERCEL ? "/tmp/pglite" : path.join(process.cwd(), "data", "pglite"));
  const { mkdirSync } = await import("node:fs");
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder });
  await seed(db as unknown as DB);
  await syncDefaultPhotos(db as unknown as DB);
  return db as unknown as DB;
}

export function getDb(): Promise<DB> {
  if (!g.__dbPromise) {
    g.__dbPromise = connect().catch((e) => {
      g.__dbPromise = undefined;
      throw e;
    });
  }
  return g.__dbPromise;
}

export { schema };
