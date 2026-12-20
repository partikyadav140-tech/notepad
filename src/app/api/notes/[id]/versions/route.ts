import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";
import { uuidSchema } from "@/lib/validation";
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
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  const owner = await query<{ id: string }>(
    `SELECT id FROM notes WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [id, session.user.id]
  );
  if (!owner.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  const res = await query<{
    id: string;
    title: string;
    content_html: string;
    word_count: number;
    created_at: string | Date;
  }>(
    `SELECT id, title, content_html, word_count, created_at
     FROM note_versions
     WHERE note_id = $1 AND user_id = $2
     ORDER BY created_at DESC
     LIMIT 25`,
    [id, session.user.id]
  );

  return NextResponse.json({
    versions: res.rows.map((r) => ({
      id: r.id,
      title: r.title,
      contentHtml: r.content_html,
      wordCount: Number(r.word_count ?? 0),
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : new Date(r.created_at).toISOString(),
    })),
  });
}

/**
 * Save a manual snapshot of the current note state.
 */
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

  const noteRes = await query<{
    title: string;
    content_html: string;
    word_count: number;
  }>(
    `SELECT title, content_html, word_count FROM notes WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [id, session.user.id]
  );
  const note = noteRes.rows[0];
  if (!note) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  const inserted = await query<{
    id: string;
    created_at: string | Date;
  }>(
    `INSERT INTO note_versions (note_id, user_id, title, content_html, word_count)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, created_at`,
    [id, session.user.id, note.title, note.content_html, note.word_count]
  );

  return NextResponse.json(
    {
      version: {
        id: inserted.rows[0].id,
        title: note.title,
        contentHtml: note.content_html,
        wordCount: note.word_count,
        createdAt: new Date(inserted.rows[0].created_at).toISOString(),
      },
    },
    { status: 201 }
  );
}
