"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";
import type { Note } from "@/lib/types";
import { formatEntryDate, formatRelativeTime } from "@/lib/date";
import { useToast } from "./ToastProvider";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarClient({ notes }: { notes: Note[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [month, setMonth] = useState<Date>(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [creating, setCreating] = useState(false);

  const notesByDate = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes) {
      const key = n.entryDate.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(n);
      map.set(key, list);
    }
    return map;
  }, [notes]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const selectedNotes = notesByDate.get(selectedDate) ?? [];

  const handleCreateForDay = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "",
          contentHtml: "<p></p>",
          entryDate: selectedDate,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/notes/${data.note.id}`);
        router.refresh();
      } else {
        toast("Could not create entry.", "error");
        setCreating(false);
      }
    } catch {
      toast("Network error.", "error");
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.025em] folio-gradient-text">
          Calendar
        </h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Browse your notes and diary entries by date.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Monthly Grid */}
        <div className="lg:col-span-7 rounded-2xl bg-[var(--surface)] backdrop-blur-xl border border-[var(--border)] shadow-[var(--card-shadow)] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-[var(--text)]">
              {format(month, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMonth((m) => subMonths(m, 1))}
                aria-label="Previous month"
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setMonth(startOfMonth(now));
                  setSelectedDate(format(now, "yyyy-MM-dd"));
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setMonth((m) => addMonths(m, 1))}
                aria-label="Next month"
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-[11px] font-medium text-[var(--text-muted)] py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const inMonth = isSameMonth(day, month);
              const selected = key === selectedDate;
              const today = isToday(day);
              const count = notesByDate.get(key)?.length ?? 0;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 text-sm transition cursor-pointer relative ${
                    selected
                      ? "bg-[var(--accent)] text-white font-medium"
                      : today
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                      : inMonth
                      ? "text-[var(--text)] hover:bg-[var(--surface-hover)]"
                      : "text-[var(--text-muted)] opacity-50 hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <span className="tabular-nums leading-none">{format(day, "d")}</span>
                  {count > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selected ? "bg-white" : "bg-[var(--accent)]"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Entries */}
        <div className="lg:col-span-5 rounded-2xl bg-[var(--surface)] backdrop-blur-xl border border-[var(--border)] shadow-[var(--card-shadow)] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--text)]">
                {formatEntryDate(selectedDate)}
              </h2>
              <p className="text-xs text-[var(--text-muted)] tabular-nums mt-0.5">
                {selectedNotes.length} {selectedNotes.length === 1 ? "entry" : "entries"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateForDay}
              disabled={creating}
              className="h-8 px-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-65"
            >
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              New entry
            </button>
          </div>

          {selectedNotes.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
              No entries recorded for this date.
            </div>
          ) : (
            <div className="space-y-2">
              {selectedNotes.map((n) => (
                <Link
                  key={n.id}
                  href={`/notes/${n.id}`}
                  className="block p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--border-strong)] transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-[var(--text)] truncate">
                      {n.title.trim() || "Untitled note"}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                      {formatRelativeTime(n.updatedAt)}
                    </span>
                  </div>
                  {n.contentText.trim() && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                      {n.contentText.trim()}
                    </p>
                  )}
                  {n.diaryName && (
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: n.diaryColor || "var(--accent)" }}
                      />
                      {n.diaryName}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
