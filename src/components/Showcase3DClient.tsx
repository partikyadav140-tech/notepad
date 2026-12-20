"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Compass,
  Heart,
  Briefcase,
  Moon,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface DiaryShowcase {
  id: string;
  name: string;
  subtitle: string;
  entries: number;
  coverGradient: string;
  spineColor: string;
  accentHex: string;
  icon: React.ComponentType<{ className?: string }>;
  dateLabel: string;
  mood: string;
  pageTitle: string;
  pageBody: string;
  quote: string;
}

const DIARIES: DiaryShowcase[] = [
  {
    id: "personal",
    name: "Personal Diary",
    subtitle: "Daily reflections & quiet moments",
    entries: 42,
    coverGradient: "from-indigo-500 via-violet-600 to-purple-700",
    spineColor: "#3730A3",
    accentHex: "#818CF8",
    icon: BookOpen,
    dateLabel: "Dec 20, 2026",
    mood: "😌 Calm",
    pageTitle: "Slow mornings feel different",
    pageBody:
      "Made tea before unlocking my phone. Wrote down three things worth remembering this week and closed the laptop early.",
    quote: "Consistency feels lighter when it's gentle.",
  },
  {
    id: "travel",
    name: "Travel Log",
    subtitle: "Maps, cafes & mountain trails",
    entries: 18,
    coverGradient: "from-cyan-400 via-sky-500 to-blue-700",
    spineColor: "#0369A1",
    accentHex: "#38BDF8",
    icon: Compass,
    dateLabel: "Nov 14, 2026",
    mood: "😊 Happy",
    pageTitle: "Ridge walk at golden hour",
    pageBody:
      "Windy climb up the north trail. Found a tiny bakery downhill serving warm cardamom rolls and black coffee.",
    quote: "Collect small places, not souvenirs.",
  },
  {
    id: "gratitude",
    name: "Gratitude",
    subtitle: "Ordinary joys worth keeping",
    entries: 31,
    coverGradient: "from-amber-400 via-orange-500 to-rose-600",
    spineColor: "#BE123C",
    accentHex: "#FB7185",
    icon: Heart,
    dateLabel: "Dec 18, 2026",
    mood: "🙏 Grateful",
    pageTitle: "Three small bright spots",
    pageBody:
      "1. Crisp sunlight across the desk.\n2. An unexpected call from an old friend.\n3. Finally finishing that long book.",
    quote: "Joy hides inside ordinary hours.",
  },
  {
    id: "work",
    name: "Work & Ideas",
    subtitle: "Plans, launches & clear notes",
    entries: 27,
    coverGradient: "from-emerald-400 via-teal-500 to-cyan-700",
    spineColor: "#0F766E",
    accentHex: "#34D399",
    icon: Briefcase,
    dateLabel: "Dec 15, 2026",
    mood: "🎯 Focused",
    pageTitle: "Launch checklist & notes",
    pageBody:
      "Cut the unnecessary steps and shipped the core workflow first. Everything feels faster and clearer now.",
    quote: "Simplicity is the strongest multiplier.",
  },
  {
    id: "night",
    name: "Night Thoughts",
    subtitle: "Late-hour ideas & honest words",
    entries: 19,
    coverGradient: "from-fuchsia-500 via-purple-600 to-slate-900",
    spineColor: "#6B21A8",
    accentHex: "#E879F9",
    icon: Moon,
    dateLabel: "Dec 19, 2026",
    mood: "💭 Reflective",
    pageTitle: "Before calling it a night",
    pageBody:
      "Nothing feels heavy once it's written on paper. Tomorrow doesn't need every answer tonight.",
    quote: "Write it down so your mind can rest.",
  },
];

export function Showcase3DClient() {
  const [selectedId, setSelectedId] = useState(DIARIES[0].id);
  const [isOpen, setIsOpen] = useState(false);

  const selected = DIARIES.find((d) => d.id === selectedId) ?? DIARIES[0];
  const SelectedIcon = selected.icon;

  const selectDiary = (id: string) => {
    if (id === selectedId) {
      setIsOpen((o) => !o);
    } else {
      setSelectedId(id);
      setIsOpen(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive 3D Bookshelf
        </span>
        <h1 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.08]">
          Every story gets{" "}
          <span className="bg-gradient-to-r from-amber-300 via-rose-300 to-fuchsia-300 bg-clip-text text-transparent">
            its own diary.
          </span>
        </h1>
        <p className="text-[15px] sm:text-[17px] text-slate-300">
          Pick a vibrant 3D hardcover book below, then tap the cover to swing it open and peek inside.
        </p>
      </div>

      {/* Main 3D Openable Book Stage */}
      <div className="relative flex flex-col items-center justify-center py-6 sm:py-10">
        {/* Dynamic ambient glow matching selected book */}
        <div
          aria-hidden="true"
          className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-[110px] opacity-40 transition-colors duration-500 pointer-events-none"
          style={{ backgroundColor: selected.accentHex }}
        />

        <div className="book-3d-wrap">
          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            aria-label={isOpen ? "Close diary book" : "Open diary book"}
            className={`book-3d ${isOpen ? "is-open" : "hover-tilt"} w-[260px] h-[350px] sm:w-[290px] sm:h-[380px] text-left cursor-pointer focus:outline-none`}
          >
            {/* Inside Page (Visible when cover flips open!) */}
            <div className="absolute inset-0 rounded-r-2xl rounded-l-md bg-[#FFFDF8] text-[#202124] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75)] p-5 sm:p-6 flex flex-col justify-between border border-amber-100/80">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-200 pb-2">
                  <span>{selected.dateLabel}</span>
                  <span>{selected.mood}</span>
                </div>
                <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                  {selected.pageTitle}
                </h2>
                <p className="text-[12.5px] leading-relaxed text-slate-700 whitespace-pre-line">
                  {selected.pageBody}
                </p>
                <blockquote
                  className="border-l-2 pl-3 text-[12px] italic text-slate-600"
                  style={{ borderColor: selected.accentHex }}
                >
                  “{selected.quote}”
                </blockquote>
              </div>
              <div className="flex items-center justify-between text-[10.5px] text-slate-400">
                <span>{selected.name}</span>
                <span>Tap to close</span>
              </div>
            </div>

            {/* Book Thickness / Page Edge */}
            <div
              aria-hidden="true"
              className="absolute top-1 bottom-1 right-0 w-3 rounded-r bg-gradient-to-l from-amber-100 via-stone-200 to-amber-50"
              style={{ transform: "translateZ(-4px) translateX(6px) rotateY(90deg)" }}
            />

            {/* Hardcover Front Cover (Flips open in 3D!) */}
            <div
              className={`book-3d-cover absolute inset-0 rounded-r-2xl rounded-l-md bg-gradient-to-br ${selected.coverGradient} p-6 flex flex-col justify-between text-white shadow-[0_22px_50px_-10px_rgba(0,0,0,0.65)] backface-hidden`}
              style={{
                borderLeft: `12px solid ${selected.spineColor}`,
              }}
            >
              {/* Subtle metallic sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-r-2xl bg-gradient-to-tr from-black/20 via-transparent to-white/25"
              />

              <div className="relative flex items-center justify-between">
                <span className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-inner">
                  <SelectedIcon className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                  Folio
                </span>
              </div>

              <div className="relative space-y-1.5">
                <div className="h-px w-10 bg-white/45 mb-3" />
                <h3 className="text-2xl font-bold tracking-[-0.02em] leading-tight">
                  {selected.name}
                </h3>
                <p className="text-xs text-white/85">{selected.subtitle}</p>
              </div>

              <div className="relative flex items-center justify-between text-[11px] text-white/85 pt-3 border-t border-white/20">
                <span>{selected.entries} entries</span>
                <span className="font-semibold">
                  {isOpen ? "Close cover" : "Tap to open →"}
                </span>
              </div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          className="mt-6 h-10 px-5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-semibold text-white transition cursor-pointer"
        >
          {isOpen ? "Close 3D diary cover" : "Open 3D diary cover"}
        </button>
      </div>

      {/* Diary Selector Shelf */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {DIARIES.map((d) => {
          const Icon = d.icon;
          const active = d.id === selectedId;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDiary(d.id)}
              className={`p-4 rounded-2xl text-left border transition cursor-pointer ${
                active
                  ? "bg-white/14 border-white/35 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)] scale-[1.02]"
                  : "bg-[#0E1225]/80 border-white/10 hover:border-white/25 hover:bg-white/8"
              }`}
            >
              <span
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${d.coverGradient} text-white flex items-center justify-center shadow-md`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <div className="mt-3 text-sm font-semibold text-white truncate">
                {d.name}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                {d.entries} entries
              </div>
            </button>
          );
        })}
      </div>

      {/* CTA */}
      <div className="text-center pt-2">
        <Link
          href="/signup"
          className="h-12 px-7 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500 hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-[0_12px_36px_-8px_rgba(244,63,94,0.65)]"
        >
          Create your own diaries
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
