import { NextResponse } from "next/server";
import { query, isUniqueViolation } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import {
  attachSessionCookie,
  attachThemeCookie,
  createSession,
} from "@/lib/session";
import { checkRateLimit, getIpFromRequest, verifySameOrigin } from "@/lib/security";
import { authCredentialsSchema, normalizeUsername } from "@/lib/validation";
import { mapUserRow, type UserRow } from "@/lib/mappers";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getIpFromRequest(req);
  if (!checkRateLimit(`signup:${ip}`, 15, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many account requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = authCredentialsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid username or password." },
      { status: 400 }
    );
  }

  const username = parsed.data.username.trim();
  const normalized = normalizeUsername(username);

  try {
    const existing = await query<{ id: string }>(
      `SELECT id FROM users WHERE username_normalized = $1 LIMIT 1`,
      [normalized]
    );
    if (existing.rows[0]) {
      return NextResponse.json(
        { error: "That username is already taken. Please choose another." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    // Strictly enforce role = 'user' on public signup
    const inserted = await query<UserRow>(
      `INSERT INTO users (username, username_normalized, password_hash, role, last_login_at)
       VALUES ($1, $2, $3, 'user', NOW())
       RETURNING id, username, role, theme, is_suspended, last_login_at, created_at, updated_at`,
      [username, normalized, passwordHash]
    );

    const userRow = inserted.rows[0];
    // Create a clean default personal diary for new accounts
    await query(
      `INSERT INTO diaries (user_id, name, description, color, icon, is_default)
       VALUES ($1, 'Personal Diary', 'Daily reflections and private thoughts.', '#5B67E8', 'book', TRUE)`,
      [userRow.id]
    );

    const { token, expiresAt } = await createSession({
      userId: userRow.id,
      scope: "user",
      req,
    });

    await logAuditEvent({
      actorId: userRow.id,
      actorUsername: userRow.username,
      action: "user.signup",
      targetType: "user",
      targetId: userRow.id,
    });

    const res = NextResponse.json({ user: mapUserRow(userRow) }, { status: 201 });
    attachSessionCookie(res, "user", token, expiresAt, req);
    attachThemeCookie(res, userRow.theme, req);
    return res;
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json(
        { error: "That username is already taken. Please choose another." },
        { status: 409 }
      );
    }
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Could not create account right now." }, { status: 500 });
  }
}
