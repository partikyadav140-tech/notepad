import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { getUserNote } from "@/lib/queries";
import { query } from "@/lib/db";
import {
  computeWordAndCharCounts,
  sanitizeHtml,
  sanitizeTags,
  stripHtmlToText,
  updateNoteSchema,
  uuidSchema,
} from "@/lib/validation";
import { mapNoteRow, type NoteRow } from "@/lib/mappers";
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

  const note = await getUserNote(session.user.id, id);
  if (!note) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  return NextResponse.json({ note });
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
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = updateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid note update." },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Enforce server-side read-only protection on trashed notes (unless restoring)
  const currentRes = await query<{ is_trashed: boolean }>(
    `SELECT is_trashed FROM notes WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [id, session.user.id]
  );
  if (!currentRes.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }
  const currentlyTrashed = currentRes.rows[0].is_trashed;
  const restoring = data.isTrashed === false;
  const editingContent =
    data.title !== undefined ||
    data.contentHtml !== undefined ||
    data.contentText !== undefined ||
    data.tags !== undefined ||
    data.mood !== undefined ||
    data.diaryId !== undefined ||
    data.color !== undefined ||
    data.entryDate !== undefined ||
    data.isPinned === true;
  if (currentlyTrashed && !restoring && editingContent) {
    return NextResponse.json(
      { error: "Restore this note from Trash before editing it." },
      { status: 409 }
    );
  }

  const sets: string[] = [];
  const params: unknown[] = [];

  if (data.title !== undefined) {
    params.push(data.title);
    sets.push(`title = $${params.length}`);
  }

  if (data.contentHtml !== undefined) {
    const cleanHtml = sanitizeHtml(data.contentHtml);
    const plain = data.contentText !== undefined ? data.contentText : stripHtmlToText(cleanHtml);
    const { wordCount, charCount } = computeWordAndCharCounts(plain);
    params.push(cleanHtml);
    sets.push(`content_html = $${params.length}`);
    params.push(plain);
    sets.push(`content_text = $${params.length}`);
    params.push(wordCount);
    sets.push(`word_count = $${params.length}`);
    params.push(charCount);
    sets.push(`char_count = $${params.length}`);
  } else if (data.contentText !== undefined) {
    const { wordCount, charCount } = computeWordAndCharCounts(data.contentText);
    params.push(data.contentText);
    sets.push(`content_text = $${params.length}`);
    params.push(wordCount);
    sets.push(`word_count = $${params.length}`);
    params.push(charCount);
    sets.push(`char_count = $${params.length}`);
  }

  if (data.diaryId !== undefined) {
    if (data.diaryId !== null) {
      const check = await query<{ id: string }>(
        `SELECT id FROM diaries WHERE id = $1 AND user_id = $2 LIMIT 1`,
        [data.diaryId, session.user.id]
      );
      if (!check.rows[0]) {
        return NextResponse.json({ error: "Selected diary not found." }, { status: 404 });
      }
    }
    params.push(data.diaryId);
    sets.push(`diary_id = $${params.length}`);
  }

  if (data.color !== undefined) {
    const normalizedColor = data.color && data.color !== "none" ? data.color : null;
    params.push(normalizedColor);
    sets.push(`color = $${params.length}`);
  }

  if (data.tags !== undefined) {
    params.push(JSON.stringify(sanitizeTags(data.tags)));
    sets.push(`tags = $${params.length}::jsonb`);
  }

  if (data.mood !== undefined) {
    const normalizedMood = data.mood && data.mood !== "" ? data.mood : null;
    params.push(normalizedMood);
    sets.push(`mood = $${params.length}`);
  }

  if (data.isPinned !== undefined) {
    params.push(data.isPinned);
    sets.push(`is_pinned = $${params.length}`);
  }

  if (data.isFavorite !== undefined) {
    params.push(data.isFavorite);
    sets.push(`is_favorite = $${params.length}`);
  }

  if (data.isArchived !== undefined) {
    params.push(data.isArchived);
    sets.push(`is_archived = $${params.length}`);
    if (data.isArchived) {
      sets.push("is_pinned = FALSE");
    }
  }

  if (data.isTrashed !== undefined) {
    params.push(data.isTrashed);
    sets.push(`is_trashed = $${params.length}`);
    if (data.isTrashed) {
      sets.push("trashed_at = NOW()");
      sets.push("is_pinned = FALSE");
    } else {
      sets.push("trashed_at = NULL");
    }
  }

  if (data.entryDate !== undefined) {
    params.push(data.entryDate);
    sets.push(`entry_date = $${params.length}::date`);
  }

  if (sets.length === 0) {
    const existing = await getUserNote(session.user.id, id);
    if (!existing) return NextResponse.json({ error: "Note not found." }, { status: 404 });
    return NextResponse.json({ note: existing });
  }

  // Auto-snapshot the previous version before overwriting content (throttled to 10 min)
  if (data.contentHtml !== undefined || data.title !== undefined) {
    try {
      const lastSnap = await query<{ created_at: string | Date }>(
        `SELECT created_at FROM note_versions
         WHERE note_id = $1 AND user_id = $2
         ORDER BY created_at DESC
         LIMIT 1`,
        [id, session.user.id]
      );
      const lastMs = lastSnap.rows[0]
        ? new Date(lastSnap.rows[0].created_at).getTime()
        : 0;
      if (Date.now() - lastMs > 10 * 60 * 1000) {
        const prev = await query<{
          title: string;
          content_html: string;
          word_count: number;
        }>(
          `SELECT title, content_html, word_count FROM notes WHERE id = $1 AND user_id = $2 LIMIT 1`,
          [id, session.user.id]
        );
        const p = prev.rows[0];
        if (p && (p.title.trim() || p.word_count > 0)) {
          await query(
            `INSERT INTO note_versions (note_id, user_id, title, content_html, word_count)
             VALUES ($1, $2, $3, $4, $5)`,
            [id, session.user.id, p.title, p.content_html, p.word_count]
          );
          // Keep at most 25 recent snapshots per note
          query(
            `DELETE FROM note_versions
             WHERE note_id = $1
               AND id NOT IN (
                 SELECT id FROM note_versions WHERE note_id = $1 ORDER BY created_at DESC LIMIT 25
               )`,
            [id]
          ).catch(() => {});
        }
      }
    } catch {
      // Non-fatal snapshot failure
    }
  }

  sets.push("version = version + 1");
  sets.push("updated_at = NOW()");

  params.push(id, session.user.id);
  const res = await query<NoteRow>(
    `UPDATE notes
     SET ${sets.join(", ")}
     WHERE id = $${params.length - 1} AND user_id = $${params.length}
     RETURNING *,
       (SELECT name FROM diaries WHERE id = notes.diary_id) AS diary_name,
       (SELECT color FROM diaries WHERE id = notes.diary_id) AS diary_color`,
    params
  );

  if (!res.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  return NextResponse.json({ note: mapNoteRow(res.rows[0]) });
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
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400 });
  }

  const res = await query(
    `DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id`,
    [id, session.user.id]
  );

  if (res.rowCount === 0) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
