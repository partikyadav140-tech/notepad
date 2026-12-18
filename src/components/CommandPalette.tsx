"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Home,
  FileText,
  BookOpen,
  Star,
  Archive,
  Trash2,
  CalendarDays,
  Settings,
  Sun,
  Moon,
  CornerDownLeft,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { todayIsoDate } from "@/lib/date";

interface QuickNote {
  id: string;
  title: string;
  diaryName?: string | null;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void | Promise<void>;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [recentNotes, setRecentNotes] = useState<QuickNote[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIdx(0);
    setTimeout(() => inputRef.current?.focus(), 10);
    let cancelled = false;
    fetch("/api/notes?scope=all&sort=updated")
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.notes) ? data.notes : [];
        setRecentNotes(
          list.slice(0, 20).map((n: { id: string; title?: string; diaryName?: string | null }) => ({
            id: n.id,
            title: n.title || "Untitled note",
            diaryName: n.diaryName ?? null,
          }))
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const createNew = async () => {
      onClose();
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "",
          contentHtml: "<p></p>",
          entryDate: todayIsoDate(),
        }),
      });
      if (res.ok) {
        const d = await res.json();
        router.push(`/notes/${d.note.id}`);
        router.refresh();
      }
    };

    const nav = (path: string) => () => {
      onClose();
      router.push(path);
    };

    const base: PaletteItem[] = [
      { id: "new-note", group: "Actions", label: "Create new note", hint: "Enter", icon: Plus, onSelect: createNew },
      {
        id: "toggle-theme",
        group: "Actions",
        label: resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        icon: resolvedTheme === "dark" ? Sun : Moon,
        onSelect: () => {
          void setTheme(resolvedTheme === "dark" ? "light" : "dark", true);
          onClose();
        },
      },
      { id: "nav-home", group: "Navigate", label: "Home Dashboard", icon: Home, onSelect: nav("/dashboard") },
      { id: "nav-notes", group: "Navigate", label: "All Notes", icon: FileText, onSelect: nav("/notes") },
      { id: "nav-diaries", group: "Navigate", label: "My Diaries", icon: BookOpen, onSelect: nav("/diaries") },
      { id: "nav-fav", group: "Navigate", label: "Favorites", icon: Star, onSelect: nav("/favorites") },
      { id: "nav-arch", group: "Navigate", label: "Archived", icon: Archive, onSelect: nav("/archived") },
      { id: "nav-trash", group: "Navigate", label: "Trash", icon: Trash2, onSelect: nav("/trash") },
      { id: "nav-cal", group: "Navigate", label: "Calendar", icon: CalendarDays, onSelect: nav("/calendar") },
      { id: "nav-set", group: "Navigate", label: "Settings", icon: Settings, onSelect: nav("/settings") },
      ...recentNotes.map((n) => ({
        id: `note-${n.id}`,
        group: "Notes",
        label: n.title,
        hint: n.diaryName ?? undefined,
        icon: FileText,
        onSelect: nav(`/notes/${n.id}`),
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base.slice(0, 14);
    return base.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q)) ||
        i.group.toLowerCase().includes(q)
    );
  }, [query, recentNotes, resolvedTheme, setTheme, router, onClose]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12dvh] px-4 bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick switcher"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                onClose();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx((i) => (items.length ? (i + 1) % items.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((i) =>
                  items.length ? (i - 1 + items.length) % items.length : 0
                );
              } else if (e.key === "Enter" && items[activeIdx]) {
                e.preventDefault();
                void items[activeIdx].onSelect();
              }
            }}
            placeholder="Jump to a note, page, or action…"
            className="flex-1 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55dvh] overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
              No matches found.
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => void item.onSelect()}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition cursor-pointer ${
                    selected
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0 opacity-80" />
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0 text-[11px] text-[var(--text-muted)]">
                    {item.hint && <span className="truncate max-w-[110px]">{item.hint}</span>}
                    {selected && <CornerDownLeft className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
