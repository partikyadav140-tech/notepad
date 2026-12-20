import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";
import {
  computeWordAndCharCounts,
  stripHtmlToText,
  uuidSchema,
} from "@/lib/validation";
import { mapNoteRow, type NoteRow } from "@/lib/mappers";
import { verifySameOrigin } from "@/lib/security";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string; versionId: string }> }
) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id, versionId } = await context.params;
  if (!uuidSchema.safeParse(id).success || !uuidSchema.safeParse(versionId).success) {
    return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
  }

  const verRes = await query<{ title: string; content_html: string }>(
    `SELECT title, content_html FROM note_versions
     WHERE id = $1 AND note_id = $2 AND user_id = $3
     LIMIT 1`,
    [versionId, id, session.user.id]
  );
  const version = verRes.rows[0];
  if (!version) {
    return NextResponse.json({ error: "Version not found." }, { status: 404 });
  }

  const currentRes = await query<{
    title: string;
    content_html: string;
    word_count: number;
    is_trashed: boolean;
  }>(
    `SELECT title, content_html, word_count, is_trashed FROM notes WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [id, session.user.id]
  );
  const current = currentRes.rows[0];
  if (!current) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }
  if (current.is_trashed) {
    return NextResponse.json(
      { error: "Restore this note from Trash before restoring a version." },
      { status: 409 }
    );
  }

  // Safely snapshot the current state BEFORE restoring
  await query(
    `INSERT INTO note_versions (note_id, user_id, title, content_html, word_count)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, session.user.id, current.title, current.content_html, current.word_count]
  );

  const plain = stripHtmlToText(version.content_html);
  const { wordCount, charCount } = computeWordAndCharCounts(plain);

  const updated = await query<NoteRow>(
    `UPDATE notes
     SET title = $1, content_html = $2, content_text = $3,
         word_count = $4, char_count = $5,
         version = version + 1, updated_at = NOW()
     WHERE id = $6 AND user_id = $7
     RETURNING *,
       (SELECT name FROM diaries WHERE id = notes.diary_id) AS diary_name,
       (SELECT color FROM diaries WHERE id = notes.diary_id) AS diary_color`,
    [version.title, version.content_html, plain, wordCount, charCount, id, session.user.id]
  );

  return NextResponse.json({ note: mapNoteRow(updated.rows[0]) });
}
