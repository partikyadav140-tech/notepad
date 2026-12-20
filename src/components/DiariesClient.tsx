"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, MoreHorizontal, Pencil, Trash2, X, Loader2, BookOpen, Archive, ArchiveRestore } from "lucide-react";
import { DIARY_COLORS, DIARY_ICONS, type Diary } from "@/lib/types";
import { formatRelativeTime } from "@/lib/date";
import { DiaryIcon } from "./DiaryIcon";
import { ConfirmModal } from "./ConfirmModal";
import { useToast } from "./ToastProvider";

export function DiariesClient({ initialDiaries }: { initialDiaries: Diary[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [diaries, setDiaries] = useState<Diary[]>(initialDiaries);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Diary | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Diary | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [saving, setSaving] = useState(false);

  const visibleDiaries = diaries.filter((d) => (showArchived ? d.isArchived : !d.isArchived));
  const archivedCount = diaries.filter((d) => d.isArchived).length;

  const toggleArchiveDiary = async (d: Diary) => {
    setMenuId(null);
    const res = await fetch(`/api/diaries/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !d.isArchived }),
    });
    if (res.ok) {
      const { diary: updated } = await res.json();
      setDiaries((prev) => prev.map((x) => (x.id === d.id ? updated : x)));
      toast(updated.isArchived ? "Diary archived" : "Diary restored");
      router.refresh();
    } else {
      toast("Could not update diary.", "error");
    }
  };

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(DIARY_COLORS[0]);
  const [icon, setIcon] = useState<string>(DIARY_ICONS[0]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setColor(DIARY_COLORS[0]);
    setIcon(DIARY_ICONS[0]);
    setModalOpen(true);
  };

  const openEdit = (d: Diary) => {
    setMenuId(null);
    setEditing(d);
    setName(d.name);
    setDescription(d.description);
    setColor(d.color);
    setIcon(d.icon);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast("Please enter a diary name.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(editing ? `/api/diaries/${editing.id}` : "/api/diaries", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim(), color, icon }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(data.error || "Could not save diary.", "error");
        return;
      }
      if (editing) {
        setDiaries((prev) => prev.map((d) => (d.id === editing.id ? data.diary : d)));
        toast("Diary updated");
      } else {
        setDiaries((prev) => [data.diary, ...prev]);
        toast("Diary created");
      }
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/diaries/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDiaries((prev) => prev.filter((d) => d.id !== deleteTarget.id));
        toast("Diary deleted. Its notes remain in All Notes.");
        router.refresh();
      } else {
        toast("Could not delete diary.", "error");
      }
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5" onClick={() => menuId && setMenuId(null)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.025em] folio-gradient-text">
            My Diaries
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Organize reflections, travel logs, and private journals separately.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {archivedCount > 0 && (
            <button
              type="button"
              onClick={() => setShowArchived((s) => !s)}
              className={`h-9 px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                showArchived
                  ? "bg-[var(--accent-soft)] border-[var(--accent)]/30 text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              {showArchived ? "Active diaries" : `Archived (${archivedCount})`}
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="h-9 px-3.5 rounded-xl folio-btn-gradient text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Diary
          </button>
        </div>
      </div>

      {visibleDiaries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <h2 className="mt-3.5 text-[15px] font-medium text-[var(--text)]">
            {showArchived ? "No archived diaries" : "No diaries yet"}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-xs mx-auto">
            {showArchived
              ? "Archived diaries stay safely stored here until you restore them."
              : "Create separate diaries for daily journaling, gratitude, projects, or travel."}
          </p>
          {!showArchived && (
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create diary
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleDiaries.map((diary) => (
            <div
              key={diary.id}
              style={{ borderLeftWidth: "7px", borderLeftColor: diary.color }}
              className="group relative rounded-2xl bg-[var(--surface)] border border-[var(--border)] folio-card-3d hover:border-[var(--border-strong)]"
            >
              <Link href={`/diaries/${diary.id}`} className="block p-5">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: diary.color }}
                  >
                    <DiaryIcon name={diary.icon} className="w-5 h-5" />
                  </div>
                </div>
                <h2 className="mt-4 text-[16px] font-semibold tracking-[-0.015em] text-[var(--text)] truncate">
                  {diary.name}
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)] line-clamp-2 min-h-[2.4em]">
                  {diary.description || "Private diary entries."}
                </p>
                <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
                  <span className="tabular-nums">
                    {diary.noteCount} {diary.noteCount === 1 ? "entry" : "entries"}
                  </span>
                  <span>{formatRelativeTime(diary.updatedAt)}</span>
                </div>
              </Link>

              <div className="absolute top-3.5 right-3.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMenuId(menuId === diary.id ? null : diary.id);
                  }}
                  aria-label="Diary options"
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {menuId === diary.id && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-1 w-36 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-lg py-1 z-30 text-[13px]"
                  >
                    <button
                      type="button"
                      onClick={() => openEdit(diary)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleArchiveDiary(diary)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer"
                    >
                      {diary.isArchived ? (
                        <ArchiveRestore className="w-3.5 h-3.5" />
                      ) : (
                        <Archive className="w-3.5 h-3.5" />
                      )}
                      {diary.isArchived ? "Restore" : "Archive"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuId(null);
                        setDeleteTarget(diary);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal (Bottom Sheet on mobile) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xl p-5 space-y-4 safe-bottom"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text)]">
                {editing ? "Edit diary" : "Create new diary"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Name
              </label>
              <input
                type="text"
                autoFocus
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Daily Journal"
                className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Description <span className="text-[var(--text-muted)]">(optional)</span>
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will you write here?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                Accent color
              </label>
              <div className="flex flex-wrap gap-2">
                {DIARY_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full transition cursor-pointer ${
                      color === c
                        ? "ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]"
                        : "opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                Icon
              </label>
              <div className="grid grid-cols-8 gap-1.5">
                {DIARY_ICONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    className={`h-9 rounded-lg flex items-center justify-center border transition cursor-pointer ${
                      icon === ic
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                    }`}
                    aria-label={`Icon ${ic}`}
                  >
                    <DiaryIcon name={ic} className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 px-4 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-65 cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? "Save changes" : "Create diary"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete “${deleteTarget?.name ?? ""}”?`}
        description="The diary folder will be removed, but all notes inside it will remain safe in All Notes."
        confirmLabel="Delete diary"
        destructive
        loading={saving}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
