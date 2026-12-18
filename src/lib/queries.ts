import { query } from "./db";
import {
  mapAdminDiaryRow,
  mapAdminNoteRow,
  mapAdminUserRow,
  mapAuditRow,
  mapDiaryRow,
  mapNoteRow,
  type AuditRow,
  type DiaryRow,
  type NoteRow,
  type UserRow,
} from "./mappers";
import type {
  AdminDiaryItem,
  AdminNoteItem,
  AdminUserSummary,
  AuditLogItem,
  Diary,
  Note,
} from "./types";

export async function listUserDiaries(
  userId: string,
  options?: { includeArchived?: boolean }
): Promise<Diary[]> {
  const archivedClause = options?.includeArchived ? "" : "AND d.is_archived = FALSE";
  const res = await query<DiaryRow>(
    `SELECT
       d.*,
       COUNT(n.id) FILTER (WHERE n.is_trashed = FALSE AND n.is_archived = FALSE) AS note_count
     FROM diaries d
     LEFT JOIN notes n ON n.diary_id = d.id AND n.user_id = d.user_id
     WHERE d.user_id = $1 ${archivedClause}
     GROUP BY d.id
     ORDER BY d.is_archived ASC, d.is_default DESC, d.updated_at DESC`,
    [userId]
  );
  return res.rows.map(mapDiaryRow);
}

export async function getUserDiary(userId: string, diaryId: string): Promise<Diary | null> {
  const res = await query<DiaryRow>(
    `SELECT
       d.*,
       COUNT(n.id) FILTER (WHERE n.is_trashed = FALSE AND n.is_archived = FALSE) AS note_count
     FROM diaries d
     LEFT JOIN notes n ON n.diary_id = d.id AND n.user_id = d.user_id
     WHERE d.user_id = $1 AND d.id = $2
     GROUP BY d.id
     LIMIT 1`,
    [userId, diaryId]
  );
  return res.rows[0] ? mapDiaryRow(res.rows[0]) : null;
}

export interface ListNotesFilter {
  scope?: "all" | "favorites" | "archived" | "trash" | "pinned";
  diaryId?: string;
  tag?: string;
  color?: string;
  date?: string; // YYYY-MM-DD
  month?: string; // YYYY-MM
  search?: string;
  sort?: "updated" | "created" | "title" | "entry_date" | "oldest";
  limit?: number;
  offset?: number;
}

export async function listUserNotes(userId: string, filter: ListNotesFilter = {}): Promise<Note[]> {
  const conditions: string[] = ["n.user_id = $1"];
  const params: unknown[] = [userId];

  const scope = filter.scope ?? "all";
  if (scope === "trash") {
    conditions.push("n.is_trashed = TRUE");
  } else if (scope === "archived") {
    conditions.push("n.is_trashed = FALSE AND n.is_archived = TRUE");
  } else if (scope === "favorites") {
    conditions.push("n.is_trashed = FALSE AND n.is_archived = FALSE AND n.is_favorite = TRUE");
  } else if (scope === "pinned") {
    conditions.push("n.is_trashed = FALSE AND n.is_archived = FALSE AND n.is_pinned = TRUE");
  } else {
    conditions.push("n.is_trashed = FALSE AND n.is_archived = FALSE");
  }

  if (filter.diaryId) {
    params.push(filter.diaryId);
    conditions.push(`n.diary_id = $${params.length}`);
  }

  if (filter.color) {
    params.push(filter.color);
    conditions.push(`n.color = $${params.length}`);
  }

  if (filter.date) {
    params.push(filter.date);
    conditions.push(`n.entry_date = $${params.length}::date`);
  }

  if (filter.month && /^\d{4}-\d{2}$/.test(filter.month)) {
    const start = `${filter.month}-01`;
    params.push(start);
    conditions.push(
      `n.entry_date >= $${params.length}::date AND n.entry_date < ($${params.length}::date + INTERVAL '1 month')`
    );
  }

  if (filter.tag) {
    params.push(filter.tag);
    conditions.push(`n.tags @> to_jsonb(ARRAY[$${params.length}]::text[])`);
  }

  if (filter.search && filter.search.trim()) {
    params.push(`%${filter.search.trim()}%`);
    const p = `$${params.length}`;
    conditions.push(`(n.title ILIKE ${p} OR n.content_text ILIKE ${p} OR n.tags::text ILIKE ${p})`);
  }

  let orderBy = "n.is_pinned DESC, n.updated_at DESC";
  if (filter.sort === "created") orderBy = "n.is_pinned DESC, n.created_at DESC";
  if (filter.sort === "oldest") orderBy = "n.is_pinned DESC, n.updated_at ASC";
  if (filter.sort === "title") orderBy = "n.is_pinned DESC, LOWER(n.title) ASC, n.updated_at DESC";
  if (filter.sort === "entry_date") orderBy = "n.entry_date DESC, n.updated_at DESC";
  if (scope === "trash") orderBy = "n.trashed_at DESC NULLS LAST, n.updated_at DESC";

  const limit = Math.min(Math.max(filter.limit ?? 200, 1), 500);
  const offset = Math.max(filter.offset ?? 0, 0);
  params.push(limit);
  const limitIdx = params.length;
  params.push(offset);
  const offsetIdx = params.length;

  const res = await query<NoteRow>(
    `SELECT
       n.*,
       d.name AS diary_name,
       d.color AS diary_color
     FROM notes n
     LEFT JOIN diaries d ON d.id = n.diary_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY ${orderBy}
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    params
  );

  return res.rows.map(mapNoteRow);
}

export async function getUserWritingStreak(userId: string): Promise<number> {
  const res = await query<{ entry_date: string | Date }>(
    `SELECT DISTINCT entry_date
     FROM notes
     WHERE user_id = $1 AND is_trashed = FALSE
     ORDER BY entry_date DESC
     LIMIT 400`,
    [userId]
  );
  if (res.rows.length === 0) return 0;

  const dates = new Set(
    res.rows.map((r) =>
      typeof r.entry_date === "string"
        ? r.entry_date.slice(0, 10)
        : r.entry_date.toISOString().slice(0, 10)
    )
  );

  const cursor = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  // Allow streak to continue if user wrote today OR yesterday
  if (!dates.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dates.has(fmt(cursor))) return 0;
  }

  let streak = 0;
  while (dates.has(fmt(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export async function getUserMemories(userId: string): Promise<Note[]> {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const year = now.getFullYear();

  const res = await query<NoteRow>(
    `SELECT
       n.*,
       d.name AS diary_name,
       d.color AS diary_color
     FROM notes n
     LEFT JOIN diaries d ON d.id = n.diary_id
     WHERE n.user_id = $1
       AND n.is_trashed = FALSE
       AND EXTRACT(MONTH FROM n.entry_date) = $2
       AND EXTRACT(DAY FROM n.entry_date) = $3
       AND EXTRACT(YEAR FROM n.entry_date) < $4
     ORDER BY n.entry_date DESC
     LIMIT 20`,
    [userId, month, day, year]
  );
  return res.rows.map(mapNoteRow);
}

export async function getUserNote(userId: string, noteId: string): Promise<Note | null> {
  const res = await query<NoteRow>(
    `SELECT
       n.*,
       d.name AS diary_name,
       d.color AS diary_color
     FROM notes n
     LEFT JOIN diaries d ON d.id = n.diary_id
     WHERE n.user_id = $1 AND n.id = $2
     LIMIT 1`,
    [userId, noteId]
  );
  return res.rows[0] ? mapNoteRow(res.rows[0]) : null;
}

export async function getUserCounts(userId: string) {
  const res = await query<{
    all_count: string;
    favorites_count: string;
    archived_count: string;
    trash_count: string;
    diaries_count: string;
  }>(
    `SELECT
       COUNT(*) FILTER (WHERE is_trashed = FALSE AND is_archived = FALSE) AS all_count,
       COUNT(*) FILTER (WHERE is_trashed = FALSE AND is_archived = FALSE AND is_favorite = TRUE) AS favorites_count,
       COUNT(*) FILTER (WHERE is_trashed = FALSE AND is_archived = TRUE) AS archived_count,
       COUNT(*) FILTER (WHERE is_trashed = TRUE) AS trash_count,
       (SELECT COUNT(*) FROM diaries WHERE user_id = $1) AS diaries_count
     FROM notes
     WHERE user_id = $1`,
    [userId]
  );
  const r = res.rows[0];
  return {
    all: Number(r?.all_count ?? 0),
    favorites: Number(r?.favorites_count ?? 0),
    archived: Number(r?.archived_count ?? 0),
    trash: Number(r?.trash_count ?? 0),
    diaries: Number(r?.diaries_count ?? 0),
  };
}

export async function getAdminOverview() {
  const statsRes = await query<{
    total_users: string;
    active_users: string;
    total_notes: string;
    total_diaries: string;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
       (SELECT COUNT(*) FROM users WHERE role = 'user' AND is_suspended = FALSE) AS active_users,
       (SELECT COUNT(*) FROM notes WHERE is_trashed = FALSE) AS total_notes,
       (SELECT COUNT(*) FROM diaries) AS total_diaries`
  );
  const s = statsRes.rows[0];
  return {
    totalUsers: Number(s?.total_users ?? 0),
    activeUsers: Number(s?.active_users ?? 0),
    totalNotes: Number(s?.total_notes ?? 0),
    totalDiaries: Number(s?.total_diaries ?? 0),
  };
}

export async function listAdminUsers(search?: string): Promise<AdminUserSummary[]> {
  const params: unknown[] = [];
  let where = "WHERE u.role = 'user'";
  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    where += ` AND u.username ILIKE $1`;
  }
  const res = await query<UserRow>(
    `SELECT
       u.id,
       u.username,
       u.role,
       u.theme,
       u.is_suspended,
       u.last_login_at,
       u.created_at,
       u.updated_at,
       (SELECT COUNT(*) FROM notes n WHERE n.user_id = u.id) AS note_count,
       (SELECT COUNT(*) FROM diaries d WHERE d.user_id = u.id) AS diary_count
     FROM users u
     ${where}
     ORDER BY u.created_at DESC
     LIMIT 300`,
    params
  );
  return res.rows.map(mapAdminUserRow);
}

export async function listAdminNotes(params: {
  search?: string;
  userId?: string;
  diaryId?: string;
  status?: "all" | "active" | "archived" | "trash";
}): Promise<AdminNoteItem[]> {
  const conditions: string[] = ["1=1"];
  const args: unknown[] = [];

  if (params.userId) {
    args.push(params.userId);
    conditions.push(`n.user_id = $${args.length}`);
  }
  if (params.diaryId) {
    args.push(params.diaryId);
    conditions.push(`n.diary_id = $${args.length}`);
  }
  if (params.status === "active") {
    conditions.push("n.is_trashed = FALSE AND n.is_archived = FALSE");
  } else if (params.status === "archived") {
    conditions.push("n.is_trashed = FALSE AND n.is_archived = TRUE");
  } else if (params.status === "trash") {
    conditions.push("n.is_trashed = TRUE");
  }
  if (params.search && params.search.trim()) {
    args.push(`%${params.search.trim()}%`);
    const p = `$${args.length}`;
    conditions.push(`(n.title ILIKE ${p} OR n.content_text ILIKE ${p} OR u.username ILIKE ${p})`);
  }

  const res = await query<NoteRow>(
    `SELECT
       n.*,
       d.name AS diary_name,
       d.color AS diary_color,
       u.username AS owner_username
     FROM notes n
     INNER JOIN users u ON u.id = n.user_id
     LEFT JOIN diaries d ON d.id = n.diary_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY n.updated_at DESC
     LIMIT 250`,
    args
  );
  return res.rows.map(mapAdminNoteRow);
}

export async function listAdminDiaries(params: {
  search?: string;
  userId?: string;
}): Promise<AdminDiaryItem[]> {
  const conditions: string[] = ["1=1"];
  const args: unknown[] = [];

  if (params.userId) {
    args.push(params.userId);
    conditions.push(`d.user_id = $${args.length}`);
  }
  if (params.search && params.search.trim()) {
    args.push(`%${params.search.trim()}%`);
    const p = `$${args.length}`;
    conditions.push(`(d.name ILIKE ${p} OR d.description ILIKE ${p} OR u.username ILIKE ${p})`);
  }

  const res = await query<DiaryRow>(
    `SELECT
       d.*,
       u.username AS owner_username,
       COUNT(n.id) AS note_count
     FROM diaries d
     INNER JOIN users u ON u.id = d.user_id
     LEFT JOIN notes n ON n.diary_id = d.id
     WHERE ${conditions.join(" AND ")}
     GROUP BY d.id, u.username
     ORDER BY d.updated_at DESC
     LIMIT 250`,
    args
  );
  return res.rows.map(mapAdminDiaryRow);
}

export async function listAuditLogs(): Promise<AuditLogItem[]> {
  const res = await query<AuditRow>(
    `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 120`
  );
  return res.rows.map(mapAuditRow);
}
