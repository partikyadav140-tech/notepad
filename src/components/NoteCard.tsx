"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Pin,
  Star,
  MoreHorizontal,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { MOOD_OPTIONS, NOTE_COLORS, type Note } from "@/lib/types";
import { formatRelativeTime } from "@/lib/date";
import { useTheme } from "./ThemeProvider";

export function NoteCard({
  note,
  mode = "default",
  onAction,
}: {
  note: Note;
  mode?: "default" | "archived" | "trash";
  onAction: (action: string, note: Note) => void;
}) {
  const { resolvedTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const colorDef = NOTE_COLORS.find((c) => c.id === note.color);
  const tintBg =
    colorDef && colorDef.id !== "none"
      ? resolvedTheme === "dark"
        ? colorDef.dark
        : colorDef.light
      : undefined;

  const snippet = note.contentText.replace(/\s+/g, " ").trim().slice(0, 160);
  const displayTitle = note.title.trim() || "Untitled note";

  const trigger = (action: string) => {
    setMenuOpen(false);
    onAction(action, note);
  };

  return (
    <article
      style={tintBg ? { backgroundColor: tintBg } : undefined}
      className={`group relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] folio-card-3d hover:border-[var(--border-strong)] ${
        menuOpen ? "z-20" : "z-0"
      }`}
    >
      <Link
        href={`/notes/${note.id}`}
        className="block p-4 pb-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-2xl"
      >
        <div className="flex items-start justify-between gap-2 pr-7">
          <h3
            className={`text-[15px] font-semibold leading-snug tracking-[-0.01em] line-clamp-1 ${
              note.title.trim() ? "text-[var(--text)]" : "text-[var(--text-secondary)]"
            }`}
          >
            {displayTitle}
          </h3>
        </div>

        {snippet ? (
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">
            {snippet}
          </p>
        ) : (
          <p className="mt-1.5 text-[13.5px] text-[var(--text-muted)] italic">
            Empty note
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
          {note.isPinned && (
            <span className="inline-flex items-center gap-0.5 text-[var(--accent)] font-medium">
              <Pin className="w-3 h-3" />
            </span>
          )}
          {note.isFavorite && (
            <span className="inline-flex items-center gap-0.5 text-amber-500">
              <Star className="w-3 h-3 fill-amber-500" />
            </span>
          )}
          {note.diaryName && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[var(--text-secondary)] max-w-[140px] truncate">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: note.diaryColor || "var(--accent)" }}
              />
              <span className="truncate">{note.diaryName}</span>
            </span>
          )}
          {note.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[var(--text-secondary)]"
            >
              #{tag}
            </span>
          ))}
          {note.tags.length > 2 && (
            <span className="text-[var(--text-muted)]">+{note.tags.length - 2}</span>
          )}
          {note.mood && (() => {
            const m = MOOD_OPTIONS.find((x) => x.id === note.mood);
            return m ? <span title={m.label}>{m.emoji}</span> : null;
          })()}
          {note.isTrashed && note.trashedAt && (() => {
            const elapsed = Math.floor(
              (Date.now() - new Date(note.trashedAt).getTime()) / (24 * 60 * 60 * 1000)
            );
            const left = Math.max(0, 30 - elapsed);
            return (
              <span className="text-[11px] text-[var(--danger)]/80">
                {left}d left
              </span>
            );
          })()}
          <span className="ml-auto shrink-0 tabular-nums">
            {formatRelativeTime(note.updatedAt)}
          </span>
        </div>
      </Link>

      {/* Overflow action menu */}
      <div ref={menuRef} className="absolute top-2.5 right-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMenuOpen((o) => !o);
          }}
          aria-label="Note actions"
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100 transition cursor-pointer"
          style={menuOpen ? { opacity: 1 } : undefined}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-1 w-44 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-lg py-1 z-30 text-[13px]">
            {mode === "default" && (
              <>
                <MenuBtn
                  icon={Pin}
                  label={note.isPinned ? "Unpin note" : "Pin note"}
                  onClick={() => trigger("toggle-pin")}
                />
                <MenuBtn
                  icon={Star}
                  label={note.isFavorite ? "Remove favorite" : "Add to favorites"}
                  onClick={() => trigger("toggle-favorite")}
                />
                <MenuBtn icon={Copy} label="Duplicate" onClick={() => trigger("duplicate")} />
                <MenuBtn icon={Archive} label="Archive" onClick={() => trigger("archive")} />
                <div className="my-1 border-t border-[var(--border)]" />
                <MenuBtn
                  icon={Trash2}
                  label="Move to trash"
                  danger
                  onClick={() => trigger("trash")}
                />
              </>
            )}
            {mode === "archived" && (
              <>
                <MenuBtn
                  icon={ArchiveRestore}
                  label="Restore from archive"
                  onClick={() => trigger("unarchive")}
                />
                <MenuBtn icon={Copy} label="Duplicate" onClick={() => trigger("duplicate")} />
                <div className="my-1 border-t border-[var(--border)]" />
                <MenuBtn
                  icon={Trash2}
                  label="Move to trash"
                  danger
                  onClick={() => trigger("trash")}
                />
              </>
            )}
            {mode === "trash" && (
              <>
                <MenuBtn icon={RotateCcw} label="Restore note" onClick={() => trigger("restore")} />
                <div className="my-1 border-t border-[var(--border)]" />
                <MenuBtn
                  icon={Trash2}
                  label="Delete permanently"
                  danger
                  onClick={() => trigger("delete-forever")}
                />
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function MenuBtn({
  icon: Icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition cursor-pointer ${
        danger
          ? "text-[var(--danger)] hover:bg-[var(--danger-soft)]"
          : "text-[var(--text)] hover:bg-[var(--surface-hover)]"
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
