import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { attachSessionCookie, createSession } from "@/lib/session";
import { checkRateLimit, getIpFromRequest, verifySameOrigin } from "@/lib/security";
import { loginCredentialsSchema, normalizeUsername } from "@/lib/validation";
import { mapUserRow, type UserRow } from "@/lib/mappers";
import { logAuditEvent } from "@/lib/audit";

interface AuthAdminRow extends UserRow {
  password_hash: string;
}

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getIpFromRequest(req);
  if (!checkRateLimit(`admin-login:${ip}`, 15, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many administrator sign-in attempts. Please wait before trying again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = loginCredentialsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Administrator username and password are required." },
      { status: 400 }
    );
  }

  const normalized = normalizeUsername(parsed.data.username);

  if (
    !checkRateLimit(`admin-login-user:${ip}:${normalized}`, 8, 10 * 60 * 1000) ||
    !checkRateLimit(`admin-login-acct:${normalized}`, 20, 15 * 60 * 1000)
  ) {
    return NextResponse.json(
      { error: "Too many administrator sign-in attempts. Please wait before trying again." },
      { status: 429 }
    );
  }

  const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO2kF4Y9L1F9r9kK6aY9nZ4sM5rX6uN1W";

  const found = await query<AuthAdminRow>(
    `SELECT id, username, role, theme, is_suspended, password_hash, last_login_at, created_at, updated_at
     FROM users
     WHERE username_normalized = $1 AND role = 'admin'
     LIMIT 1`,
    [normalized]
  );

  const row = found.rows[0];
  if (!row) {
    await verifyPassword(parsed.data.password, DUMMY_HASH).catch(() => false);
    return NextResponse.json(
      { error: "Invalid administrator credentials." },
      { status: 401 }
    );
  }

  const valid = await verifyPassword(parsed.data.password, row.password_hash);
  if (!valid || row.is_suspended) {
    return NextResponse.json(
      { error: "Invalid administrator credentials." },
      { status: 401 }
    );
  }

  await query(`UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1`, [
    row.id,
  ]);

  const { token, expiresAt } = await createSession({
    userId: row.id,
    scope: "admin",
    req,
  });

  await logAuditEvent({
    actorId: row.id,
    actorUsername: row.username,
    action: "admin.login",
    targetType: "admin",
    targetId: row.id,
  });

  const res = NextResponse.json({ admin: mapUserRow(row) });
  attachSessionCookie(res, "admin", token, expiresAt, req);
  return res;
}
