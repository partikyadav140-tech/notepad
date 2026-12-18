import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { listUserNotes, type ListNotesFilter } from "@/lib/queries";
import { query } from "@/lib/db";
import {
  computeWordAndCharCounts,
  createNoteSchema,
  isValidCalendarDate,
  sanitizeHtml,
  sanitizeTags,
  stripHtmlToText,
  uuidSchema,
} from "@/lib/validation";
import { mapNoteRow, type NoteRow } from "@/lib/mappers";
import { verifySameOrigin } from "@/lib/security";

export async function GET(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const rawScope = searchParams.get("scope");
  const scope: ListNotesFilter["scope"] =
    rawScope === "favorites" ||
    rawScope === "archived" ||
    rawScope === "trash" ||
    rawScope === "pinned"
      ? rawScope
      : "all";

  const rawSort = searchParams.get("sort");
  const sort: ListNotesFilter["sort"] =
    rawSort === "created" ||
    rawSort === "title" ||
    rawSort === "entry_date" ||
    rawSort === "oldest"
      ? rawSort
      : "updated";

  const rawLimit = Number(searchParams.get("limit") ?? 200);
  const rawOffset = Number(searchParams.get("offset") ?? 0);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.floor(rawLimit), 1), 500) : 200;
  const offset = Number.isFinite(rawOffset) ? Math.max(Math.floor(rawOffset), 0) : 0;

  const diaryId = searchParams.get("diaryId") || undefined;
  if (diaryId && !uuidSchema.safeParse(diaryId).success) {
    return NextResponse.json({ error: "Invalid diaryId filter." }, { status: 400 });
  }
  const date = searchParams.get("date") || undefined;
  if (date && !isValidCalendarDate(date)) {
    return NextResponse.json({ error: "Invalid date filter." }, { status: 400 });
  }
  const month = searchParams.get("month") || undefined;
  if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json({ error: "Invalid month filter." }, { status: 400 });
  }

  const notes = await listUserNotes(session.user.id, {
    scope,
    diaryId,
    tag: searchParams.get("tag") || undefined,
    color: searchParams.get("color") || undefined,
    date,
    month,
    search: searchParams.get("q") || undefined,
    sort,
    limit,
    offset,
  });

  return NextResponse.json({ notes, limit, offset });
}

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown = {};
  try {
    const text = await req.text();
    if (text) body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = createNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid note data." },
      { status: 400 }
    );
  }

  let diaryId = parsed.data.diaryId ?? null;
  if (diaryId) {
    const check = await query<{ id: string }>(
      `SELECT id FROM diaries WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [diaryId, session.user.id]
    );
    if (!check.rows[0]) {
      return NextResponse.json({ error: "Selected diary not found." }, { status: 404 });
    }
  }

  const cleanHtml = sanitizeHtml(parsed.data.contentHtml || "<p></p>");
  const textContent =
    parsed.data.contentText !== undefined
      ? parsed.data.contentText
      : stripHtmlToText(cleanHtml);
  const { wordCount, charCount } = computeWordAndCharCounts(textContent);
  const tags = sanitizeTags(parsed.data.tags ?? []);
  const color = parsed.data.color && parsed.data.color !== "none" ? parsed.data.color : null;
  const entryDate = parsed.data.entryDate ?? new Date().toISOString().slice(0, 10);
  const mood = parsed.data.mood && parsed.data.mood !== "" ? parsed.data.mood : null;

  const res = await query<NoteRow>(
    `INSERT INTO notes (
       user_id, diary_id, title, content_html, content_text,
       color, tags, mood, is_pinned, is_favorite, entry_date, word_count, char_count
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11::date, $12, $13)
     RETURNING *,
       (SELECT name FROM diaries WHERE id = notes.diary_id) AS diary_name,
       (SELECT color FROM diaries WHERE id = notes.diary_id) AS diary_color`,
    [
      session.user.id,
      diaryId,
      parsed.data.title ?? "",
      cleanHtml,
      textContent,
      color,
      JSON.stringify(tags),
      mood,
      parsed.data.isPinned ?? false,
      parsed.data.isFavorite ?? false,
      entryDate,
      wordCount,
      charCount,
    ]
  );

  return NextResponse.json({ note: mapNoteRow(res.rows[0]) }, { status: 201 });
}
