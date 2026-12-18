import type {
  AdminDiaryItem,
  AdminNoteItem,
  AdminUserSummary,
  AuditLogItem,
  Diary,
  Note,
  PublicUser,
  ThemePreference,
  UserRole,
} from "./types";

function toIso(value: string | Date | null | undefined): string {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toIsoNullable(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toDateOnly(value: string | Date): string {
  if (typeof value === "string") return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}

export interface DiaryRow {
  id: string;
  user_id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  is_default: boolean;
  is_archived?: boolean;
  note_count?: string | number;
  owner_username?: string;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface NoteRow {
  id: string;
  user_id: string;
  diary_id: string | null;
  diary_name?: string | null;
  diary_color?: string | null;
  owner_username?: string;
  title: string;
  content_html: string;
  content_text: string;
  color: string | null;
  tags: string[] | string;
  mood?: string | null;
  is_pinned: boolean;
  is_favorite: boolean;
  is_archived: boolean;
  is_trashed: boolean;
  trashed_at: string | Date | null;
  entry_date: string | Date;
  word_count: number;
  char_count: number;
  version: number;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface UserRow {
  id: string;
  username: string;
  role: UserRole;
  theme: ThemePreference;
  is_suspended: boolean;
  last_login_at: string | Date | null;
  created_at: string | Date;
  updated_at: string | Date;
  note_count?: string | number;
  diary_count?: string | number;
}

export interface AuditRow {
  id: string;
  actor_id: string | null;
  actor_username: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | string;
  created_at: string | Date;
}

export function mapDiaryRow(row: DiaryRow): Diary {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description ?? "",
    color: row.color ?? "#5B67E8",
    icon: row.icon ?? "book",
    isDefault: Boolean(row.is_default),
    isArchived: Boolean(row.is_archived),
    noteCount: Number(row.note_count ?? 0),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapAdminDiaryRow(row: DiaryRow): AdminDiaryItem {
  return {
    ...mapDiaryRow(row),
    ownerUsername: row.owner_username ?? "unknown",
  };
}

export function mapNoteRow(row: NoteRow): Note {
  let tags: string[] = [];
  if (Array.isArray(row.tags)) {
    tags = row.tags.filter((t): t is string => typeof t === "string");
  } else if (typeof row.tags === "string") {
    try {
      const parsed = JSON.parse(row.tags);
      if (Array.isArray(parsed)) {
        tags = parsed.filter((t): t is string => typeof t === "string");
      }
    } catch {
      tags = [];
    }
  }

  return {
    id: row.id,
    userId: row.user_id,
    diaryId: row.diary_id,
    diaryName: row.diary_name ?? null,
    diaryColor: row.diary_color ?? null,
    title: row.title ?? "",
    contentHtml: row.content_html ?? "<p></p>",
    contentText: row.content_text ?? "",
    color: row.color ?? null,
    tags,
    mood: row.mood ?? null,
    isPinned: Boolean(row.is_pinned),
    isFavorite: Boolean(row.is_favorite),
    isArchived: Boolean(row.is_archived),
    isTrashed: Boolean(row.is_trashed),
    trashedAt: toIsoNullable(row.trashed_at),
    entryDate: toDateOnly(row.entry_date),
    wordCount: Number(row.word_count ?? 0),
    charCount: Number(row.char_count ?? 0),
    version: Number(row.version ?? 1),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapAdminNoteRow(row: NoteRow): AdminNoteItem {
  return {
    ...mapNoteRow(row),
    ownerUsername: row.owner_username ?? "unknown",
  };
}

export function mapUserRow(row: UserRow): PublicUser {
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    theme: row.theme,
    isSuspended: Boolean(row.is_suspended),
    lastLoginAt: toIsoNullable(row.last_login_at),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapAdminUserRow(row: UserRow): AdminUserSummary {
  return {
    ...mapUserRow(row),
    noteCount: Number(row.note_count ?? 0),
    diaryCount: Number(row.diary_count ?? 0),
  };
}

export function mapAuditRow(row: AuditRow): AuditLogItem {
  let metadata: Record<string, unknown> = {};
  if (row.metadata && typeof row.metadata === "object") {
    metadata = row.metadata;
  } else if (typeof row.metadata === "string") {
    try {
      metadata = JSON.parse(row.metadata) as Record<string, unknown>;
    } catch {
      metadata = {};
    }
  }
  return {
    id: row.id,
    actorId: row.actor_id,
    actorUsername: row.actor_username,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    metadata,
    createdAt: toIso(row.created_at),
  };
}
