"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, Loader2, ArrowRight, PenLine, Flame, History } from "lucide-react";
import type { Diary, Note } from "@/lib/types";
import { getDateGroupLabel, getGreeting, todayIsoDate } from "@/lib/date";
import { NoteCard } from "./NoteCard";
import { DiaryIcon } from "./DiaryIcon";
import { useToast } from "./ToastProvider";

export function DashboardClient({
  username,
  initialNotes,
  diaries,
  streak = 0,
  memories = [],
}: {
  username: string;
  initialNotes: Note[];
  diaries: Diary[];
  streak?: number;
  memories?: Note[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const greeting = useMemo(() => getGreeting(username), [username]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) =>
      `${n.title} ${n.contentText} ${n.tags.join(" ")} ${n.diaryName ?? ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [notes, search]);

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const recentNotes = filteredNotes.filter((n) => !n.isPinned);

  const groupedRecent = useMemo(() => {
    const groups: { label: string; items: Note[] }[] = [];
    const map = new Map<string, Note[]>();
    for (const n of recentNotes.slice(0, 18)) {
      const label = getDateGroupLabel(n.updatedAt);
      let arr = map.get(label);
      if (!arr) {
        arr = [];
        map.set(label, arr);
        groups.push({ label, items: arr });
      }
      arr.push(n);
    }
    return groups;
  }, [recentNotes]);

  const handleCreateNote = async (diaryId?: string) => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "",
          contentHtml: "<p></p>",
          diaryId: diaryId ?? null,
          entryDate: todayIsoDate(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/notes/${data.note.id}`);
        router.refresh();
      } else {
        toast("Could not create note.", "error");
        setCreating(false);
      }
    } catch {
      toast("Network error.", "error");
      setCreating(false);
    }
  };

  const handleAction = async (action: string, note: Note) => {
    try {
      if (action === "toggle-pin") {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPinned: !note.isPinned }),
        });
        if (res.ok) {
          const { note: updated } = await res.json();
          setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
          toast(updated.isPinned ? "Note pinned" : "Note unpinned");
        }
      } else if (action === "toggle-favorite") {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isFavorite: !note.isFavorite }),
        });
        if (res.ok) {
          const { note: updated } = await res.json();
          setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
          toast(updated.isFavorite ? "Added to favorites" : "Removed from favorites");
        }
      } else if (action === "duplicate") {
        const res = await fetch(`/api/notes/${note.id}/duplicate`, { method: "POST" });
        if (res.ok) {
          const { note: copy } = await res.json();
          setNotes((prev) => [copy, ...prev]);
          toast("Note duplicated");
          router.refresh();
        }
      } else if (action === "archive") {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isArchived: true }),
        });
        if (res.ok) {
          setNotes((prev) => prev.filter((n) => n.id !== note.id));
          toast("Moved to archive");
          router.refresh();
        }
      } else if (action === "trash") {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isTrashed: true }),
        });
        if (res.ok) {
          setNotes((prev) => prev.filter((n) => n.id !== note.id));
          toast("Moved to trash");
          router.refresh();
        }
      }
    } catch {
      toast("Action failed.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Greeting + Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] text-[var(--text-secondary)]">{greeting}</p>
            {streak > 0 && (
              <span
                title="Consecutive days with a note or entry"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-medium text-[var(--text-secondary)] tabular-nums"
              >
                <Flame className="w-3 h-3 text-amber-500" />
                {streak}-day streak
              </span>
            )}
          </div>
          <h1 className="mt-0.5 text-[24px] sm:text-[26px] font-bold tracking-[-0.025em] folio-gradient-text">
            Your workspace
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <Link
            href="/notes/new"
            className="h-9 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text)] text-sm font-medium inline-flex items-center transition backdrop-blur-xl"
          >
            Templates
          </Link>
          <button
            type="button"
            onClick={() => handleCreateNote()}
            disabled={creating}
            className="h-9 px-4 rounded-xl folio-btn-gradient text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-65"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Note
          </button>
        </div>
      </div>

      {/* Quick Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes and diaries…"
          className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 focus:border-[var(--accent)] transition"
        />
      </div>

      {/* Diaries Quick Strip */}
      {diaries.length > 0 && !search.trim() && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              My Diaries
            </h2>
            <Link
              href="/diaries"
              className="text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              Manage
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {diaries.slice(0, 6).map((d) => (
              <Link
                key={d.id}
                href={`/diaries/${d.id}`}
                style={{ borderLeftWidth: "4px", borderLeftColor: d.color }}
                className="shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] folio-card-3d hover:border-[var(--border-strong)] min-w-[172px]"
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: d.color }}
                >
                  <DiaryIcon name={d.icon} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-[var(--text)] truncate max-w-[130px]">
                    {d.name}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {d.noteCount} {d.noteCount === 1 ? "entry" : "entries"}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* On This Day Memories (only shown when previous years have entries) */}
      {memories.length > 0 && !search.trim() && (
        <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            <History className="w-3.5 h-3.5" />
            On this day
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {memories.slice(0, 2).map((m) => (
              <Link
                key={m.id}
                href={`/notes/${m.id}`}
                className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--border-strong)] transition"
              >
                <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {m.entryDate.slice(0, 4)}
                </div>
                <div className="text-sm font-medium text-[var(--text)] truncate mt-0.5">
                  {m.title.trim() || "Untitled entry"}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Empty state for new accounts */}
      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] backdrop-blur-xl px-6 py-16 text-center shadow-[var(--card-shadow)]">
          <div className="w-12 h-12 mx-auto rounded-2xl folio-btn-gradient flex items-center justify-center">
            <PenLine className="w-5 h-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[var(--text)]">
            A quiet place to write
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
            Create your first note or diary entry. Changes save automatically as you write.
          </p>
          <button
            type="button"
            onClick={() => handleCreateNote()}
            disabled={creating}
            className="mt-5 h-10 px-5 rounded-xl folio-btn-gradient text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Write your first note
          </button>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[var(--text)]">No notes match “{search}”</p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="mt-3 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pinned */}
          {pinnedNotes.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Pinned
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {pinnedNotes.map((n) => (
                  <NoteCard key={n.id} note={n} onAction={handleAction} />
                ))}
              </div>
            </section>
          )}

          {/* Recently Edited, grouped by date */}
          {groupedRecent.map((group) => (
            <section key={group.label} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  {group.label}
                </h2>
                {group.label === groupedRecent[0]?.label && recentNotes.length > 6 && (
                  <Link
                    href="/notes"
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    View all
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.items.map((n) => (
                  <NoteCard key={n.id} note={n} onAction={handleAction} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
