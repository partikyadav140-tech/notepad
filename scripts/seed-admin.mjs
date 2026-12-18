import bcrypt from "bcryptjs";
import pg from "pg";
import path from "node:path";
import fs from "node:fs";

const username = process.env.ADMIN_USERNAME?.trim();
const password = process.env.ADMIN_PASSWORD;

if (!username || !password) {
  console.error(
    "Missing required environment variables: ADMIN_USERNAME and ADMIN_PASSWORD.\n" +
      "Example:\n  ADMIN_USERNAME=admin ADMIN_PASSWORD='strong-password' npm run seed:admin"
  );
  process.exit(1);
}

if (username.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
  console.error("ADMIN_USERNAME must be at least 3 chars (letters, numbers, ., _, -).");
  process.exit(1);
}

if (password.length < 8) {
  console.error("ADMIN_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const normalized = username.toLowerCase();
const passwordHash = await bcrypt.hash(password, 12);

const schemaSql = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  username_normalized TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

const upsertSql = `
INSERT INTO users (username, username_normalized, password_hash, role, is_suspended)
VALUES ($1, $2, $3, 'admin', FALSE)
ON CONFLICT (username_normalized)
DO UPDATE SET
  username = EXCLUDED.username,
  password_hash = EXCLUDED.password_hash,
  role = 'admin',
  is_suspended = FALSE,
  updated_at = NOW()
RETURNING id, username, role;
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
  await client.query(schemaSql);
  const res = await client.query(upsertSql, [username, normalized, passwordHash]);
  await client.end();
  console.log(`Admin account ready in PostgreSQL: ${res.rows[0].username} (${res.rows[0].id})`);
} else {
  const { PGlite } = await import("@electric-sql/pglite");
  const dataDir = path.join(process.cwd(), ".data", "pglite");
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new PGlite(dataDir);
  await db.waitReady;
  await db.exec(schemaSql);
  const res = await db.query(upsertSql, [username, normalized, passwordHash]);
  await db.close();
  console.log(`Admin account ready in local PGlite: ${res.rows[0].username} (${res.rows[0].id})`);
}
