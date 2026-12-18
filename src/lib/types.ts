/**
 * Minimal brand & domain types shared across server and client.
 */
export type UserRole = "user" | "admin";
export type ThemePreference = "light" | "dark" | "system";

export interface PublicUser {
  id: string;
  username: string;
  role: UserRole;
  theme: ThemePreference;
  isSuspended: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Diary {
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  isDefault: boolean;
  isArchived: boolean;
  noteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  noteId: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  diaryId: string | null;
  diaryName?: string | null;
  diaryColor?: string | null;
  title: string;
  contentHtml: string;
  contentText: string;
  color: string | null;
  tags: string[];
  mood: string | null;
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  isTrashed: boolean;
  trashedAt: string | null;
  entryDate: string; // YYYY-MM-DD
  wordCount: number;
  charCount: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserSummary extends PublicUser {
  noteCount: number;
  diaryCount: number;
}

export interface AdminNoteItem extends Note {
  ownerUsername: string;
}

export interface AdminDiaryItem extends Diary {
  ownerUsername: string;
}

export interface AuditLogItem {
  id: string;
  actorId: string | null;
  actorUsername: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export const NOTE_COLORS = [
  { id: "none", label: "Default", light: "transparent", dark: "transparent", swatch: "#E5E7EB" },
  { id: "indigo", label: "Indigo", light: "#EEF0FD", dark: "#1E2238", swatch: "#6366F1" },
  { id: "sage", label: "Sage", light: "#ECF5F0", dark: "#182620", swatch: "#34D399" },
  { id: "amber", label: "Sand", light: "#FBF5E8", dark: "#2A2417", swatch: "#F59E0B" },
  { id: "rose", label: "Rose", light: "#FCEFF1", dark: "#2A1B20", swatch: "#FB7185" },
  { id: "slate", label: "Slate", light: "#F1F3F6", dark: "#1F242E", swatch: "#94A3B8" },
  { id: "sky", label: "Mist", light: "#EDF5FC", dark: "#172430", swatch: "#38BDF8" },
] as const;

export const DIARY_COLORS = [
  "#5B67E8",
  "#4F46E5",
  "#0EA5E9",
  "#10B981",
  "#D97706",
  "#E11D48",
  "#7C3AED",
  "#64748B",
] as const;

export const DIARY_ICONS = [
  "book",
  "feather",
  "sun",
  "moon",
  "compass",
  "heart",
  "sparkles",
  "briefcase",
] as const;

export const MOOD_OPTIONS = [
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "calm", label: "Calm", emoji: "😌" },
  { id: "grateful", label: "Grateful", emoji: "🙏" },
  { id: "focused", label: "Focused", emoji: "🎯" },
  { id: "reflective", label: "Reflective", emoji: "💭" },
  { id: "tired", label: "Tired", emoji: "😴" },
  { id: "stressed", label: "Stressed", emoji: "😓" },
  { id: "sad", label: "Low", emoji: "😔" },
] as const;

export type MoodId = (typeof MOOD_OPTIONS)[number]["id"];
