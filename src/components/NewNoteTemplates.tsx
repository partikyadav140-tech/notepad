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
  Shuffle,
} from "lucide-react";
import { NOTE_TEMPLATES, type NoteTemplate } from "@/lib/templates";
import { getDailyPrompt, REFLECTION_PROMPTS } from "@/lib/prompts";
import type { Diary } from "@/lib/types";
import { todayIsoDate } from "@/lib/date";
import { escapeHtml } from "@/lib/export";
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
  const [promptIdx, setPromptIdx] = useState<number>(() =>
    Math.max(0, REFLECTION_PROMPTS.indexOf(getDailyPrompt()))
  );
  const currentPrompt = REFLECTION_PROMPTS[promptIdx] ?? REFLECTION_PROMPTS[0];

  const handleUsePrompt = async () => {
    if (creatingId) return;
    setCreatingId("prompt");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: currentPrompt,
          contentHtml: `<blockquote><p>${escapeHtml(currentPrompt)}</p></blockquote><p></p>`,
          diaryId: selectedDiaryId || null,
          tags: ["journal"],
          mood: "reflective",
          entryDate: todayIsoDate(),
        }),
      });
      if (res.ok) {
        const { note } = await res.json();
        router.push(`/notes/${note.id}`);
        router.refresh();
      } else {
        toast("Could not create entry.", "error");
        setCreatingId(null);
      }
    } catch {
      toast("Network error.", "error");
      setCreatingId(null);
    }
  };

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

      {/* Subtle Daily Reflection Prompt */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Today&apos;s prompt
          </div>
          <p className="mt-1 text-sm text-[var(--text)] leading-snug">
            “{currentPrompt}”
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPromptIdx((i) => (i + 1) % REFLECTION_PROMPTS.length)}
            aria-label="Shuffle prompt"
            className="h-8 px-2.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-hover)] text-xs text-[var(--text-secondary)] inline-flex items-center gap-1 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            disabled={Boolean(creatingId)}
            onClick={() => void handleUsePrompt()}
            className="h-8 px-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-65"
          >
            {creatingId === "prompt" && <Loader2 className="w-3 h-3 animate-spin" />}
            Write on this
          </button>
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
