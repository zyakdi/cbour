// Runs before the Vercel build. A production build stops here when a setting
// is missing, so the version already online stays up.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const missing = ["FAMILY_CODE", "SESSION_SECRET"].filter(
  (name) => !process.env[name],
);
if (!url) missing.push("DATABASE_URL");

if (missing.length > 0) {
  console.error(`Variables manquantes : ${missing.join(", ")} (voir README)`);
  process.exit(process.env.VERCEL_ENV === "preview" ? 0 : 1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  // Two builds at once must not apply the same migration twice.
  await client.query("select pg_advisory_lock(727001)");
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  console.log("Base de données à jour");
} finally {
  await client.end();
}
