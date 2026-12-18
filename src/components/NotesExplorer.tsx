"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
  FileText,
  Loader2,
} from "lucide-react";
import { NOTE_COLORS, type Diary, type Note } from "@/lib/types";
import { getDateGroupLabel, todayIsoDate } from "@/lib/date";
import { NoteCard } from "./NoteCard";
import { ConfirmModal } from "./ConfirmModal";
import { useToast } from "./ToastProvider";

export function NotesExplorer({
  title,
  subtitle,
  initialNotes,
  diaries,
  mode = "default",
  defaultDiaryId,
  autoFocusSearch = false,
  emptyTitle,
  emptyDescription,
  showCreateButton = true,
  headerActions,
}: {
  title: string;
  subtitle?: string;
  initialNotes: Note[];
  diaries: Diary[];
  mode?: "default" | "archived" | "trash";
  defaultDiaryId?: string;
  autoFocusSearch?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  showCreateButton?: boolean;
  headerActions?: React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"updated" | "created" | "title" | "oldest">("updated");
  const [diaryFilter, setDiaryFilter] = useState<string>("all");
  const [colorFilter, setColorFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [emptyTrashOpen, setEmptyTrashOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = notes.filter((n) => {
      if (diaryFilter !== "all" && n.diaryId !== diaryFilter) return false;
      if (colorFilter !== "all" && n.color !== colorFilter) return false;
      if (q) {
        const hay = `${n.title} ${n.contentText} ${n.tags.join(" ")} ${n.diaryName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (mode === "default" && a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sort === "title") return (a.title || "Untitled").localeCompare(b.title || "Untitled");
      if (sort === "created") return b.createdAt.localeCompare(a.createdAt);
      if (sort === "oldest") return a.updatedAt.localeCompare(b.updatedAt);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [notes, query, sort, diaryFilter, colorFilter, mode]);

  const grouped = useMemo(() => {
    if (sort === "title" || mode === "trash") {
      return [{ label: "", items: filtered }];
    }
    const groups: { label: string; items: Note[] }[] = [];
    const map = new Map<string, Note[]>();
    for (const n of filtered) {
      const key =
        mode === "default" && n.isPinned
          ? "Pinned"
          : getDateGroupLabel(sort === "created" ? n.createdAt : n.updatedAt);
      let arr = map.get(key);
      if (!arr) {
        arr = [];
        map.set(key, arr);
        groups.push({ label: key, items: arr });
      }
      arr.push(n);
    }
    return groups;
  }, [filtered, sort, mode]);

  const handleCreate = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "",
          contentHtml: "<p></p>",
          diaryId: defaultDiaryId ?? null,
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

  const handleNoteAction = async (action: string, note: Note) => {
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
      } else if (action === "unarchive") {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isArchived: false }),
        });
        if (res.ok) {
          setNotes((prev) => prev.filter((n) => n.id !== note.id));
          toast("Restored from archive");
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
      } else if (action === "restore") {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isTrashed: false }),
        });
        if (res.ok) {
          setNotes((prev) => prev.filter((n) => n.id !== note.id));
          toast("Note restored");
          router.refresh();
        }
      } else if (action === "delete-forever") {
        setDeleteTarget(note);
      }
    } catch {
      toast("Action failed. Please try again.", "error");
    }
  };

  const confirmDeleteForever = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/notes/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== deleteTarget.id));
        toast("Note permanently deleted");
        router.refresh();
      } else {
        toast("Failed to delete note", "error");
      }
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const confirmEmptyTrash = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/notes/empty-trash", { method: "POST" });
      if (res.ok) {
        setNotes([]);
        toast("Trash emptied");
        router.refresh();
      } else {
        toast("Failed to empty trash", "error");
      }
    } finally {
      setBusy(false);
      setEmptyTrashOpen(false);
    }
  };

  const hasActiveFilters = diaryFilter !== "all" || colorFilter !== "all" || query.trim() !== "";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text)] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {headerActions}
          {mode === "trash" && notes.length > 0 && (
            <button
              type="button"
              onClick={() => setEmptyTrashOpen(true)}
              className="h-9 px-3.5 rounded-xl border border-[var(--danger)]/30 text-[var(--danger)] hover:bg-[var(--danger-soft)] text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Empty trash
            </button>
          )}
          {showCreateButton && mode === "default" && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="hidden sm:inline-flex h-9 px-3.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium items-center gap-1.5 transition cursor-pointer disabled:opacity-65"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              New Note
            </button>
          )}
        </div>
      </div>

      {/* Search & Controls */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              autoFocus={autoFocusSearch}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, content, or tags…"
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25 focus:border-[var(--accent)] transition"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`h-10 px-3 rounded-xl border text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
              showFilters || diaryFilter !== "all" || colorFilter !== "all"
                ? "bg-[var(--accent-soft)] border-[var(--accent)]/30 text-[var(--accent)]"
                : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as "updated" | "created" | "title" | "oldest")
              }
              aria-label="Sort notes"
              className="h-8 px-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none"
            >
              <option value="updated">Sort: Recently edited</option>
              <option value="created">Sort: Date created</option>
              <option value="oldest">Sort: Oldest first</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>

            {!defaultDiaryId && diaries.length > 0 && (
              <select
                value={diaryFilter}
                onChange={(e) => setDiaryFilter(e.target.value)}
                aria-label="Filter by diary"
                className="h-8 px-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none"
              >
                <option value="all">All diaries</option>
                {diaries.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}

            <div className="flex items-center gap-1.5 ml-0 sm:ml-auto">
              <button
                type="button"
                onClick={() => setColorFilter("all")}
                className={`px-2 py-1 rounded-md text-xs cursor-pointer ${
                  colorFilter === "all"
                    ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                Any color
              </button>
              {NOTE_COLORS.filter((c) => c.id !== "none").map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  aria-label={`Filter by ${c.label}`}
                  onClick={() => setColorFilter(colorFilter === c.id ? "all" : c.id)}
                  className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                    colorFilter === c.id
                      ? "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--surface)]"
                      : "border-[var(--border-strong)]"
                  }`}
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-14 text-center">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-[var(--surface-subtle)] text-[var(--text-muted)] flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="mt-3.5 text-[15px] font-medium text-[var(--text)]">
            {hasActiveFilters
              ? "No matching notes"
              : emptyTitle ?? "Nothing here yet"}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-xs mx-auto">
            {hasActiveFilters
              ? "Try adjusting your search or clearing active filters."
              : emptyDescription ?? "Start writing a note to keep your thoughts organized."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDiaryFilter("all");
                setColorFilter("all");
              }}
              className="mt-4 h-9 px-4 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              Clear filters
            </button>
          ) : (
            showCreateButton &&
            mode === "default" && (
              <button
                type="button"
                onClick={handleCreate}
                className="mt-4 h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Write your first note
              </button>
            )
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.label || "all"} className="space-y-2.5">
              {group.label && (
                <h2 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)] px-0.5">
                  {group.label}
                </h2>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.items.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    mode={mode}
                    onAction={handleNoteAction}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete note permanently?"
        description="This action cannot be undone. The note will be removed forever."
        confirmLabel="Delete forever"
        destructive
        loading={busy}
        onConfirm={confirmDeleteForever}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={emptyTrashOpen}
        title="Empty trash?"
        description={`All ${notes.length} note${notes.length === 1 ? "" : "s"} in Trash will be permanently deleted. This cannot be undone.`}
        confirmLabel="Empty trash"
        destructive
        loading={busy}
        onConfirm={confirmEmptyTrash}
        onClose={() => setEmptyTrashOpen(false)}
      />
    </div>
  );
}
