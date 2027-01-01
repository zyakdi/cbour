import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

type Database = NodePgDatabase<typeof schema>;

const options = { schema, casing: "snake_case" } as const;

async function connect(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: url,
      max: 5,
      idleTimeoutMillis: 5_000,
    });
    return drizzle(pool, options);
  }

  if (process.env.VERCEL) throw new Error("DATABASE_URL n'est pas définie");

  // Local development: an embedded Postgres, nothing to install.
  const { mkdir } = await import("node:fs/promises");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  await mkdir(".data", { recursive: true });
  const local = drizzle(new PGlite(".data/postgres"), options);
  await migrate(local, { migrationsFolder: "drizzle" });
  return local as unknown as Database;
}

const shared = globalThis as unknown as { cbourDb?: Promise<Database> };

export function getDb() {
  shared.cbourDb ??= connect().catch((error) => {
    shared.cbourDb = undefined;
    throw error;
  });
  return shared.cbourDb;
}
