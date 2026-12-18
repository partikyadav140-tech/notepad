import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import {
  attachSessionCookie,
  attachThemeCookie,
  createSession,
} from "@/lib/session";
import { checkRateLimit, getIpFromRequest, verifySameOrigin } from "@/lib/security";
import { loginCredentialsSchema, normalizeUsername } from "@/lib/validation";
import { mapUserRow, type UserRow } from "@/lib/mappers";
import { logAuditEvent } from "@/lib/audit";

interface AuthUserRow extends UserRow {
  password_hash: string;
}

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getIpFromRequest(req);
  if (!checkRateLimit(`login:${ip}`, 30, 5 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a moment and try again." },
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
      { error: parsed.error.issues[0]?.message ?? "Username and password are required." },
      { status: 400 }
    );
  }

  const normalized = normalizeUsername(parsed.data.username);

  if (
    !checkRateLimit(`login-user:${ip}:${normalized}`, 10, 5 * 60 * 1000) ||
    !checkRateLimit(`login-acct:${normalized}`, 25, 10 * 60 * 1000)
  ) {
    return NextResponse.json(
      { error: "Too many sign-in attempts for this account. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  // Precomputed dummy bcrypt hash (cost 12) for constant-time comparison when username doesn't exist
  const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO2kF4Y9L1F9r9kK6aY9nZ4sM5rX6uN1W";

  try {
    const found = await query<AuthUserRow>(
      `SELECT id, username, role, theme, is_suspended, password_hash, last_login_at, created_at, updated_at
       FROM users
       WHERE username_normalized = $1
       LIMIT 1`,
      [normalized]
    );

    const row = found.rows[0];
    if (!row) {
      await verifyPassword(parsed.data.password, DUMMY_HASH).catch(() => false);
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(parsed.data.password, row.password_hash);
    if (!ok) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    if (row.is_suspended) {
      return NextResponse.json(
        { error: "This account has been suspended. Contact the administrator." },
        { status: 403 }
      );
    }

    await query(`UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1`, [
      row.id,
    ]);

    const { token, expiresAt } = await createSession({
      userId: row.id,
      scope: "user",
      req,
    });

    await logAuditEvent({
      actorId: row.id,
      actorUsername: row.username,
      action: "user.login",
      targetType: "user",
      targetId: row.id,
    });

    const res = NextResponse.json({ user: mapUserRow(row) });
    attachSessionCookie(res, "user", token, expiresAt, req);
    attachThemeCookie(res, row.theme, req);
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Could not sign in right now." }, { status: 500 });
  }
}
