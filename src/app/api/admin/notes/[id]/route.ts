import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { query } from "@/lib/db";
import { uuidSchema } from "@/lib/validation";
import { verifySameOrigin } from "@/lib/security";
import { logAuditEvent } from "@/lib/audit";

import { mapAdminNoteRow, type NoteRow } from "@/lib/mappers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  const res = await query<NoteRow>(
    `SELECT n.*, d.name AS diary_name, d.color AS diary_color, u.username AS owner_username
     FROM notes n
     INNER JOIN users u ON u.id = n.user_id
     LEFT JOIN diaries d ON d.id = n.diary_id
     WHERE n.id = $1
     LIMIT 1`,
    [id]
  );

  const row = res.rows[0];
  if (!row) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorUsername: session.user.username,
    action: "admin.note_viewed",
    targetType: "note",
    targetId: id,
    metadata: { ownerUsername: row.owner_username, title: row.title || "Untitled" },
  });

  return NextResponse.json({ note: mapAdminNoteRow(row) });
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
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  const res = await query<{ id: string; title: string }>(
    `DELETE FROM notes WHERE id = $1 RETURNING id, title`,
    [id]
  );

  if (!res.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorUsername: session.user.username,
    action: "admin.note_deleted",
    targetType: "note",
    targetId: id,
    metadata: { title: res.rows[0].title || "Untitled" },
  });

  return NextResponse.json({ ok: true });
}
