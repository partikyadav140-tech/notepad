import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, revokeAllUserSessions } from "@/lib/session";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { passwordSchema, uuidSchema } from "@/lib/validation";
import { verifySameOrigin } from "@/lib/security";
import { logAuditEvent } from "@/lib/audit";

const patchUserSchema = z.object({
  isSuspended: z.boolean().optional(),
  newPassword: passwordSchema.optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid user update." },
      { status: 400 }
    );
  }

  const targetRes = await query<{ id: string; username: string; role: string }>(
    `SELECT id, username, role FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  const target = targetRes.rows[0];
  if (!target || target.role === "admin") {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (parsed.data.isSuspended !== undefined) {
    await query(
      `UPDATE users SET is_suspended = $1, updated_at = NOW() WHERE id = $2`,
      [parsed.data.isSuspended, id]
    );
    if (parsed.data.isSuspended) {
      await revokeAllUserSessions(id);
    }
    await logAuditEvent({
      actorId: session.user.id,
      actorUsername: session.user.username,
      action: parsed.data.isSuspended ? "admin.user_suspended" : "admin.user_activated",
      targetType: "user",
      targetId: id,
      metadata: { targetUsername: target.username },
    });
  }

  if (parsed.data.newPassword) {
    const hash = await hashPassword(parsed.data.newPassword);
    await query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [hash, id]
    );
    await revokeAllUserSessions(id);
    await logAuditEvent({
      actorId: session.user.id,
      actorUsername: session.user.username,
      action: "admin.user_password_reset",
      targetType: "user",
      targetId: id,
      metadata: { targetUsername: target.username },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  const targetRes = await query<{ id: string; username: string; role: string }>(
    `SELECT id, username, role FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  const target = targetRes.rows[0];
  if (!target || target.role === "admin") {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await query(`DELETE FROM users WHERE id = $1 AND role = 'user'`, [id]);

  await logAuditEvent({
    actorId: session.user.id,
    actorUsername: session.user.username,
    action: "admin.user_deleted",
    targetType: "user",
    targetId: id,
    metadata: { targetUsername: target.username },
  });

  return NextResponse.json({ ok: true });
}
