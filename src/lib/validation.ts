import { z } from "zod";
import sanitizeHtmlLib from "sanitize-html";
import { DIARY_COLORS, DIARY_ICONS, MOOD_OPTIONS, NOTE_COLORS } from "./types";

const NOTE_COLOR_IDS = NOTE_COLORS.map((c) => c.id) as [string, ...string[]];
const MOOD_IDS = MOOD_OPTIONS.map((m) => m.id) as [string, ...string[]];

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export const calendarDateSchema = z
  .string()
  .refine(isValidCalendarDate, "Invalid calendar date.");

export const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters.")
  .max(32, "Username must be at most 32 characters.")
  .regex(
    /^[a-zA-Z0-9._-]+$/,
    "Username can only contain letters, numbers, dots, underscores, and hyphens."
  );

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters.")
  .max(128, "Password must be at most 128 characters.");

export const authCredentialsSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export const loginCredentialsSchema = z.object({
  username: z.string().trim().min(1, "Username is required.").max(64),
  password: z.string().min(1, "Password is required.").max(128),
});

export const createDiarySchema = z.object({
  name: z.string().trim().min(1, "Diary name is required.").max(80, "Name is too long."),
  description: z.string().trim().max(300, "Description is too long.").optional().default(""),
  color: z
    .string()
    .refine((v) => (DIARY_COLORS as readonly string[]).includes(v) || /^#[0-9a-fA-F]{6}$/.test(v), "Invalid color.")
    .optional()
    .default("#5B67E8"),
  icon: z
    .string()
    .refine((v) => (DIARY_ICONS as readonly string[]).includes(v), "Invalid icon.")
    .optional()
    .default("book"),
});

export const updateDiarySchema = createDiarySchema.partial().extend({
  isArchived: z.boolean().optional(),
});

export const createNoteSchema = z.object({
  title: z.string().max(240).optional().default(""),
  contentHtml: z.string().max(2_000_000).optional().default("<p></p>"),
  contentText: z.string().max(1_000_000).optional(),
  diaryId: z.string().uuid().nullable().optional().default(null),
  color: z
    .string()
    .nullable()
    .optional()
    .refine((v) => v == null || v === "" || NOTE_COLOR_IDS.includes(v), "Invalid note color."),
  tags: z.array(z.string().trim().min(1).max(32)).max(20).optional().default([]),
  mood: z
    .string()
    .nullable()
    .optional()
    .refine((v) => v == null || v === "" || MOOD_IDS.includes(v), "Invalid mood."),
  isPinned: z.boolean().optional().default(false),
  isFavorite: z.boolean().optional().default(false),
  entryDate: calendarDateSchema.optional(),
});

export const updateNoteSchema = z.object({
  title: z.string().max(240).optional(),
  contentHtml: z.string().max(2_000_000).optional(),
  contentText: z.string().max(1_000_000).optional(),
  diaryId: z.string().uuid().nullable().optional(),
  color: z
    .string()
    .nullable()
    .optional()
    .refine((v) => v == null || v === "" || NOTE_COLOR_IDS.includes(v), "Invalid note color."),
  tags: z.array(z.string().trim().min(1).max(32)).max(20).optional(),
  mood: z
    .string()
    .nullable()
    .optional()
    .refine((v) => v == null || v === "" || MOOD_IDS.includes(v), "Invalid mood."),
  isPinned: z.boolean().optional(),
  isFavorite: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  isTrashed: z.boolean().optional(),
  entryDate: calendarDateSchema.optional(),
});

export const updateThemeSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: passwordSchema,
});

export const uuidSchema = z.string().uuid();

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function sanitizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const clean = raw.trim().replace(/\s+/g, " ").slice(0, 32);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out.slice(0, 20);
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Strict allowlist HTML sanitizer using `sanitize-html` matching TipTap's output.
 * Prevents XSS bypasses (SVG, malformed attributes, encoded protocols, event handlers).
 */
export function sanitizeHtml(input: string): string {
  return sanitizeHtmlLib(input, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "strike",
      "del",
      "code",
      "pre",
      "mark",
      "h1",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "blockquote",
      "hr",
      "a",
      "div",
      "label",
      "input",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"],
      p: ["style"],
      h1: ["style"],
      h2: ["style"],
      h3: ["style"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^(left|center|right|justify)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          target: "_blank",
          rel: "noopener noreferrer nofollow",
        },
      }),
      input: (tagName, attribs) => {
        if (attribs.type !== "checkbox") {
          return { tagName: "span", attribs: {} };
        }
        return {
          tagName,
          attribs: {
            type: "checkbox",
            ...(attribs.checked !== undefined ? { checked: "checked" } : {}),
            disabled: "disabled",
          },
        };
      },
    },
    exclusiveFilter: (frame) => {
      if (frame.tag === "ul" && frame.attribs["data-type"] && frame.attribs["data-type"] !== "taskList") {
        delete frame.attribs["data-type"];
      }
      if (frame.tag === "li" && frame.attribs["data-type"] && frame.attribs["data-type"] !== "taskItem") {
        delete frame.attribs["data-type"];
      }
      return false;
    },
  });
}

export function computeWordAndCharCounts(text: string): { wordCount: number; charCount: number } {
  const trimmed = text.trim();
  if (!trimmed) return { wordCount: 0, charCount: 0 };
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  return { wordCount, charCount: text.length };
}
