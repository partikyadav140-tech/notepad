"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  BookOpen,
  CheckSquare,
  Users,
  Feather,
  Heart,
  Compass,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { NOTE_TEMPLATES, type NoteTemplate } from "@/lib/templates";
import type { Diary } from "@/lib/types";
import { todayIsoDate } from "@/lib/date";
import { useToast } from "./ToastProvider";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  blank: FileText,
  "daily-journal": BookOpen,
  "todo-list": CheckSquare,
  "meeting-notes": Users,
  "personal-thoughts": Feather,
  "gratitude-journal": Heart,
  "travel-journal": Compass,
};

export function NewNoteTemplates({ diaries }: { diaries: Diary[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedDiaryId, setSelectedDiaryId] = useState<string>("");
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const handleUseTemplate = async (tpl: NoteTemplate) => {
    if (creatingId) return;
    setCreatingId(tpl.id);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: tpl.defaultTitle,
          contentHtml: tpl.contentHtml,
          diaryId: selectedDiaryId || null,
          tags: tpl.tags,
          mood: tpl.mood ?? null,
          entryDate: todayIsoDate(),
        }),
      });
      if (!res.ok) {
        toast("Could not create note.", "error");
        setCreatingId(null);
        return;
      }
      const { note } = await res.json();
      router.push(`/notes/${note.id}`);
      router.refresh();
    } catch {
      toast("Network error.", "error");
      setCreatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="space-y-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text)]">
              Start writing
            </h1>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              Begin with a blank page or choose a simple template.
            </p>
          </div>
          {diaries.length > 0 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="template-diary"
                className="text-xs text-[var(--text-secondary)] shrink-0"
              >
                Diary
              </label>
              <select
                id="template-diary"
                value={selectedDiaryId}
                onChange={(e) => setSelectedDiaryId(e.target.value)}
                className="h-9 px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)]"
              >
                <option value="">Quick note (no diary)</option>
                {diaries.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {NOTE_TEMPLATES.map((tpl) => {
          const Icon = ICON_MAP[tpl.id] ?? FileText;
          const busy = creatingId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              disabled={Boolean(creatingId)}
              onClick={() => handleUseTemplate(tpl)}
              className="text-left rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)]/50 hover:bg-[var(--accent-soft)]/30 p-5 transition cursor-pointer disabled:opacity-60 group"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[var(--surface-subtle)] group-hover:bg-[var(--accent-soft)] text-[var(--text-secondary)] group-hover:text-[var(--accent)] flex items-center justify-center transition">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
                </span>
              </div>
              <h2 className="mt-3.5 text-[15px] font-semibold text-[var(--text)]">
                {tpl.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {tpl.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
