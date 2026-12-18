import { NextResponse } from "next/server";
import { getUserSession, revokeAllUserSessions } from "@/lib/session";
import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { changePasswordSchema } from "@/lib/validation";
import { verifySameOrigin, checkRateLimit } from "@/lib/security";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!checkRateLimit(`pw-change:${session.user.id}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many password change attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid password input." },
      { status: 400 }
    );
  }

  const userRes = await query<{ password_hash: string }>(
    `SELECT password_hash FROM users WHERE id = $1 LIMIT 1`,
    [session.user.id]
  );
  const currentHash = userRes.rows[0]?.password_hash;
  if (!currentHash) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const matches = await verifyPassword(parsed.data.currentPassword, currentHash);
  if (!matches) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [
    newHash,
    session.user.id,
  ]);

  // Revoke other active sessions while keeping the current one alive
  await revokeAllUserSessions(session.user.id, session.sessionId);

  await logAuditEvent({
    actorId: session.user.id,
    actorUsername: session.user.username,
    action: "user.password_changed",
    targetType: "user",
    targetId: session.user.id,
  });

  return NextResponse.json({ ok: true });
}
