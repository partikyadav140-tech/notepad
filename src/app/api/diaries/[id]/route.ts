import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { getUserDiary } from "@/lib/queries";
import { query } from "@/lib/db";
import { updateDiarySchema, uuidSchema } from "@/lib/validation";
import { mapDiaryRow, type DiaryRow } from "@/lib/mappers";
import { verifySameOrigin } from "@/lib/security";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid diary ID." }, { status: 400 });
  }

  const diary = await getUserDiary(session.user.id, id);
  if (!diary) {
    return NextResponse.json({ error: "Diary not found." }, { status: 404 });
  }

  return NextResponse.json({ diary });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid diary ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = updateDiarySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid diary update." },
      { status: 400 }
    );
  }

  const updates: string[] = [];
  const params: unknown[] = [];

  if (parsed.data.name !== undefined) {
    params.push(parsed.data.name);
    updates.push(`name = $${params.length}`);
  }
  if (parsed.data.description !== undefined) {
    params.push(parsed.data.description);
    updates.push(`description = $${params.length}`);
  }
  if (parsed.data.color !== undefined) {
    params.push(parsed.data.color);
    updates.push(`color = $${params.length}`);
  }
  if (parsed.data.icon !== undefined) {
    params.push(parsed.data.icon);
    updates.push(`icon = $${params.length}`);
  }
  if (parsed.data.isArchived !== undefined) {
    params.push(parsed.data.isArchived);
    updates.push(`is_archived = $${params.length}`);
  }

  if (updates.length === 0) {
    const existing = await getUserDiary(session.user.id, id);
    if (!existing) return NextResponse.json({ error: "Diary not found." }, { status: 404 });
    return NextResponse.json({ diary: existing });
  }

  updates.push("updated_at = NOW()");
  params.push(id, session.user.id);

  const res = await query<DiaryRow>(
    `UPDATE diaries
     SET ${updates.join(", ")}
     WHERE id = $${params.length - 1} AND user_id = $${params.length}
     RETURNING *, (SELECT COUNT(*) FROM notes n WHERE n.diary_id = diaries.id AND n.is_trashed = FALSE AND n.is_archived = FALSE) AS note_count`,
    params
  );

  if (!res.rows[0]) {
    return NextResponse.json({ error: "Diary not found." }, { status: 404 });
  }

  return NextResponse.json({ diary: mapDiaryRow(res.rows[0]) });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid diary ID." }, { status: 400 });
  }

  // Notes in this diary have diary_id set to NULL via ON DELETE SET NULL so notes are preserved
  const res = await query(
    `DELETE FROM diaries WHERE id = $1 AND user_id = $2 RETURNING id`,
    [id, session.user.id]
  );

  if (res.rowCount === 0) {
    return NextResponse.json({ error: "Diary not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
