import pg from "pg";
import path from "node:path";
import fs from "node:fs";

/**
 * Scheduled 30-day Trash retention cleanup script.
 * Can be run daily via Render Cron Job or system cron:
 *   DATABASE_URL="postgresql://..." npm run cleanup:trash
 */
const sql = `
DELETE FROM notes
WHERE is_trashed = TRUE
  AND trashed_at IS NOT NULL
  AND trashed_at < NOW() - INTERVAL '30 days'
RETURNING id;
`;

const databaseUrl = process.env.DATABASE_URL?.trim();

if (databaseUrl) {
  const useSsl =
    process.env.DATABASE_SSL?.toLowerCase() === "true" ||
    (!databaseUrl.includes("localhost") && !databaseUrl.includes("127.0.0.1"));
  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  });
  await client.connect();
  const res = await client.query(sql);
  await client.end();
  console.log(`Trash cleanup complete: deleted ${res.rowCount ?? 0} notes older than 30 days.`);
} else {
  const { PGlite } = await import("@electric-sql/pglite");
  const dataDir = path.join(process.cwd(), ".data", "pglite");
  if (!fs.existsSync(dataDir)) {
    console.log("No local database found; nothing to clean.");
    process.exit(0);
  }
  const db = new PGlite(dataDir);
  await db.waitReady;
  const res = await db.query(sql);
  await db.close();
  console.log(`Local trash cleanup complete: deleted ${res.rows.length} notes older than 30 days.`);
}
