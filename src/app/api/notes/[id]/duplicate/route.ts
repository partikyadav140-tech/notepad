import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { getUserNote } from "@/lib/queries";
import { query } from "@/lib/db";
import { uuidSchema } from "@/lib/validation";
import { mapNoteRow, type NoteRow } from "@/lib/mappers";
import { verifySameOrigin } from "@/lib/security";

export async function POST(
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
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  const original = await getUserNote(session.user.id, id);
  if (!original) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  const copyTitle = original.title ? `${original.title} (Copy)` : "Untitled (Copy)";
  const res = await query<NoteRow>(
    `INSERT INTO notes (
       user_id, diary_id, title, content_html, content_text,
       color, tags, is_pinned, is_favorite, entry_date, word_count, char_count
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, FALSE, $8, $9::date, $10, $11)
     RETURNING *,
       (SELECT name FROM diaries WHERE id = notes.diary_id) AS diary_name,
       (SELECT color FROM diaries WHERE id = notes.diary_id) AS diary_color`,
    [
      session.user.id,
      original.diaryId,
      copyTitle,
      original.contentHtml,
      original.contentText,
      original.color,
      JSON.stringify(original.tags),
      original.isFavorite,
      original.entryDate,
      original.wordCount,
      original.charCount,
    ]
  );

  return NextResponse.json({ note: mapNoteRow(res.rows[0]) }, { status: 201 });
}
