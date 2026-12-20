"use client";

import React, { useState } from "react";
import {
  Check,
  BookOpen,
  FileText,
  Star,
  CalendarDays,
  Flame,
  Bold,
  Italic,
  Heading2,
  CheckSquare,
  Quote,
  Compass,
  Briefcase,
} from "lucide-react";

type PreviewTab = "journal" | "checklist" | "diaries";

const INITIAL_TASKS = [
  { id: "1", text: "Morning walk before checking phone", done: true },
  { id: "2", text: "Write three things I'm grateful for", done: true },
  { id: "3", text: "Read two chapters tonight", done: false },
  { id: "4", text: "Plan weekend trip itinerary", done: false },
];

export function LandingPreview() {
  const [tab, setTab] = useState<PreviewTab>("journal");
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const tabs: { id: PreviewTab; label: string }[] = [
    { id: "journal", label: "Journal" },
    { id: "checklist", label: "Checklist" },
    { id: "diaries", label: "Diaries" },
  ];

  return (
    <div className="space-y-4">
      {/* Segmented pill switcher */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Preview modes"
          className="inline-flex items-center p-1 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`h-9 px-4 sm:px-5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* App window mockup (Phone-slim card on mobile, wide workspace on desktop) */}
      <div className="max-w-[400px] md:max-w-4xl mx-auto rounded-[22px] md:rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[0_18px_50px_-24px_rgba(16,24,40,0.18)] dark:shadow-[0_18px_50px_-24px_rgba(0,0,0,0.65)] overflow-hidden">
        {/* Subtle window bar */}
        <div className="h-10 px-4 border-b border-[var(--border)] bg-[var(--bg)]/60 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
          </div>
          <span className="font-medium text-[var(--text-secondary)]">
            {tab === "journal"
              ? "Personal Diary"
              : tab === "checklist"
              ? "Daily Priorities"
              : "My Diaries"}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--success)] font-medium">
            <Check className="w-3 h-3" />
            Saved
          </span>
        </div>

        <div className="flex min-h-[340px] md:min-h-[370px]">
          {/* Desktop quiet sidebar preview */}
          <aside className="hidden md:flex md:flex-col md:w-52 shrink-0 border-r border-[var(--border)] bg-[var(--bg)]/45 p-3 space-y-1 text-[13px]">
            <div className="px-2.5 py-2 mb-1 rounded-xl bg-[var(--accent)] text-white font-medium text-center text-xs">
              + New Note
            </div>
            {[
              { icon: FileText, label: "All Notes", active: tab === "checklist" },
              { icon: BookOpen, label: "My Diaries", active: tab === "diaries" },
              { icon: Star, label: "Favorites", active: false },
              { icon: CalendarDays, label: "Calendar", active: tab === "journal" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg ${
                    item.active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
              );
            })}
            <div className="mt-auto pt-4 px-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] text-[var(--text-secondary)]">
                <Flame className="w-3 h-3 text-amber-500" />
                5-day streak
              </div>
            </div>
          </aside>

          {/* Preview Body */}
          <div className="flex-1 min-w-0 flex flex-col">
            {tab === "journal" && (
              <>
                <div className="h-9 px-4 border-b border-[var(--border)] flex items-center gap-1 text-[var(--text-muted)] overflow-x-auto no-scrollbar">
                  {[Bold, Italic, Heading2, CheckSquare, Quote].map((Icon, i) => (
                    <span
                      key={i}
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                        i === 4 ? "bg-[var(--accent-soft)] text-[var(--accent)]" : ""
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  ))}
                  <span className="ml-auto text-[10.5px] tabular-nums shrink-0">
                    1 min read
                  </span>
                </div>
                <div className="p-5 sm:p-7 space-y-3.5 text-left">
                  <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--text-muted)]">
                    <span>Sunday, December 20</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[var(--text-secondary)]">
                      🙏 Grateful
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                      Personal Diary
                    </span>
                  </div>
                  <h3 className="text-[21px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[var(--text)]">
                    A slower Sunday morning
                  </h3>
                  <p className="text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">
                    Left the phone in another room for an hour while making coffee.
                    The house felt unusually quiet, and it was easy to think clearly
                    about what matters most this week.
                  </p>
                  <blockquote className="border-l-2 border-[var(--accent)] pl-3.5 text-[14px] italic text-[var(--text-secondary)]">
                    “Keep the small habits gentle, and they tend to stay.”
                  </blockquote>
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[11px] text-[var(--text-secondary)]">
                      #morning
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[11px] text-[var(--text-secondary)]">
                      #reflection
                    </span>
                  </div>
                </div>
              </>
            )}

            {tab === "checklist" && (
              <div className="p-5 sm:p-7 space-y-4 text-left">
                <div className="flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
                  <span>Tap items to try the checklist</span>
                  <span className="tabular-nums">
                    {tasks.filter((t) => t.done).length} / {tasks.length} done
                  </span>
                </div>
                <h3 className="text-[21px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[var(--text)]">
                  Today&apos;s gentle list
                </h3>
                <ul className="space-y-2.5">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--surface-subtle)] transition text-left cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                            task.done
                              ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                              : "border-[var(--border-strong)] bg-[var(--bg)]"
                          }`}
                        >
                          {task.done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                        </span>
                        <span
                          className={`text-[14.5px] transition ${
                            task.done
                              ? "line-through text-[var(--text-muted)]"
                              : "text-[var(--text)]"
                          }`}
                        >
                          {task.text}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="pt-1 flex gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[11px] text-[var(--text-secondary)]">
                    #tasks
                  </span>
                </div>
              </div>
            )}

            {tab === "diaries" && (
              <div className="p-5 sm:p-7 space-y-4 text-left">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[19px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[var(--text)]">
                    My Diaries
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[11px] text-[var(--text-secondary)] tabular-nums">
                    <Flame className="w-3 h-3 text-amber-500" />
                    5-day streak
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      name: "Personal Diary",
                      desc: "Daily reflections & quiet moments.",
                      entries: "24 entries",
                      color: "#5B67E8",
                      icon: BookOpen,
                    },
                    {
                      name: "Travel Log",
                      desc: "Places, trails & food worth keeping.",
                      entries: "9 entries",
                      color: "#0EA5E9",
                      icon: Compass,
                    },
                    {
                      name: "Work Notes",
                      desc: "Meetings, ideas & clear priorities.",
                      entries: "16 entries",
                      color: "#10B981",
                      icon: Briefcase,
                    },
                  ].map((d) => {
                    const Icon = d.icon;
                    return (
                      <div
                        key={d.name}
                        className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3"
                      >
                        <span
                          className="w-9 h-9 rounded-xl text-white flex items-center justify-center"
                          style={{ backgroundColor: d.color }}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-[14px] font-semibold text-[var(--text)]">
                            {d.name}
                          </div>
                          <p className="mt-0.5 text-[12px] text-[var(--text-secondary)] leading-relaxed">
                            {d.desc}
                          </p>
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums pt-1 border-t border-[var(--border)]">
                          {d.entries}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
