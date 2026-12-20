"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PenLine,
  WifiOff,
  History,
  Search,
  CalendarDays,
  Download,
  RotateCw,
  ArrowRight,
  Heading2,
  CheckSquare,
  Quote,
  Calendar,
  Sparkles,
} from "lucide-react";
import { Tilt3D } from "./Tilt3D";

const FLIP_FEATURES = [
  {
    id: "editor",
    title: "TipTap Rich Editor",
    front: "Headings, bold, italic, checklists, quotes, highlights, links & Focus Mode.",
    back: "Keyboard shortcuts (Ctrl+S, Ctrl+F, Ctrl+K), reading time estimate, live word/character counter, and sticky horizontal toolbar built for phones.",
    icon: PenLine,
    gradient: "from-indigo-500 via-violet-500 to-purple-600",
    badge: "Tap to flip 3D",
  },
  {
    id: "autosave",
    title: "Zero-Loss Autosave",
    front: "Single-flight background saving that never overwrites newer typing.",
    back: "Temporary browser draft recovery catches sudden drops. Detects offline state automatically and syncs cleanly the moment your signal returns.",
    icon: WifiOff,
    gradient: "from-cyan-500 via-sky-500 to-blue-600",
    badge: "Tap to flip 3D",
  },
  {
    id: "versions",
    title: "Version History",
    front: "Automatic snapshots every 10 minutes + one-tap manual checkpoints.",
    back: "Restore any previous draft safely — Folio always snapshots your current text BEFORE restoring so nothing is ever permanently lost.",
    icon: History,
    gradient: "from-fuchsia-500 via-pink-500 to-rose-500",
    badge: "Tap to flip 3D",
  },
  {
    id: "search",
    title: "Instant Ctrl+K Search",
    front: "Jump across notes, diaries, templates, and theme toggles in milliseconds.",
    back: "Filter by diary, color label, tag, or status (Favorites, Archived, Trash). Sort by recently edited, created, oldest, or A–Z title.",
    icon: Search,
    gradient: "from-amber-400 via-orange-500 to-rose-500",
    badge: "Tap to flip 3D",
  },
  {
    id: "calendar",
    title: "Calendar & Memories",
    front: "Monthly dot calendar, mood tracking, streaks, and past-year memories.",
    back: "Click any date to browse or create entries. Daily curated reflection prompts give you fresh inspiration — with zero AI clutter.",
    icon: CalendarDays,
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
    badge: "Tap to flip 3D",
  },
  {
    id: "exports",
    title: "Total Portability",
    front: "Export single notes, entire diaries, or your full archive anytime.",
    back: "Download clean Markdown (.md preserving checklists!), Plain Text (.txt), HTML (.html), print-ready PDF, or structured JSON backups.",
    icon: Download,
    gradient: "from-violet-500 via-indigo-500 to-sky-500",
    badge: "Tap to flip 3D",
  },
];

const SLASH_DEMOS = [
  {
    id: "heading",
    cmd: "/heading",
    label: "Heading",
    icon: Heading2,
    html: "A fresh chapter starts today",
    style: "text-xl font-bold bg-gradient-to-r from-indigo-200 to-cyan-200 bg-clip-text text-transparent",
  },
  {
    id: "todo",
    cmd: "/checklist",
    label: "Checklist",
    icon: CheckSquare,
    html: "☑ Pack camera  ·  ☐ Watch sunset at the ridge",
    style: "text-sm font-medium text-emerald-300",
  },
  {
    id: "quote",
    cmd: "/quote",
    label: "Quote",
    icon: Quote,
    html: "“Small daily pages turn into unforgettable years.”",
    style: "text-sm italic text-fuchsia-200 border-l-2 border-fuchsia-400 pl-3",
  },
  {
    id: "date",
    cmd: "/date",
    label: "Date stamp",
    icon: Calendar,
    html: "Sunday, Dec 20, 2026 — 4:15 PM",
    style: "text-xs font-mono text-amber-200 bg-amber-500/15 px-2.5 py-1 rounded-lg inline-block",
  },
];

export function FeaturesClient() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [demoBlocks, setDemoBlocks] = useState<typeof SLASH_DEMOS>([
    SLASH_DEMOS[0],
    SLASH_DEMOS[2],
  ]);

  const toggleFlip = (id: string) =>
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));

  const addBlock = (item: (typeof SLASH_DEMOS)[number]) => {
    setDemoBlocks((prev) =>
      prev.some((b) => b.id === item.id) ? prev : [...prev, item]
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-16">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          Interactive Features
        </span>
        <h1 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.08]">
          Built for writers who{" "}
          <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
            love detail.
          </span>
        </h1>
        <p className="text-[15px] sm:text-[17px] text-slate-300">
          Tap any card below to flip it in 3D and explore what powers Folio.
        </p>
      </div>

      {/* 3D Flip Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FLIP_FEATURES.map((feat) => {
          const Icon = feat.icon;
          const isFlipped = Boolean(flipped[feat.id]);
          return (
            <div
              key={feat.id}
              onClick={() => toggleFlip(feat.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleFlip(feat.id);
                }
              }}
              className={`flip-card h-[240px] cursor-pointer focus:outline-none ${
                isFlipped ? "is-flipped" : ""
              }`}
            >
              <div className="flip-card-inner">
                {/* Front Face */}
                <div
                  className={`flip-face absolute inset-0 rounded-2xl p-[1.5px] bg-gradient-to-br ${feat.gradient} shadow-[0_18px_50px_-24px_rgba(99,102,241,0.5)]`}
                >
                  <div className="h-full rounded-[15px] bg-[#0D1126] p-6 flex flex-col justify-between">
                    <div className="space-y-4">
                      <span
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${feat.gradient} text-white flex items-center justify-center shadow-lg`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <h2 className="text-lg font-bold text-white">{feat.title}</h2>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-300">
                          {feat.front}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-indigo-300">
                      <span>{feat.badge}</span>
                      <RotateCw className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>

                {/* Back Face */}
                <div
                  className={`flip-face flip-back absolute inset-0 rounded-2xl bg-gradient-to-br ${feat.gradient} p-6 flex flex-col justify-between text-white shadow-2xl`}
                >
                  <div className="space-y-2">
                    <div className="text-xs uppercase tracking-wider font-semibold text-white/80">
                      Under the hood
                    </div>
                    <h2 className="text-lg font-bold">{feat.title}</h2>
                    <p className="text-[13.5px] leading-relaxed text-white/95">
                      {feat.back}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-white/90">
                    <span>Tap to flip back</span>
                    <RotateCw className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Slash Command Sandbox */}
      <Tilt3D maxTilt={6} glare={false}>
        <div className="rounded-3xl p-[1.5px] bg-gradient-to-r from-indigo-500/60 via-fuchsia-500/50 to-cyan-400/60">
          <div className="rounded-[23px] bg-[#0B0F22]/95 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-bold text-white tracking-[-0.02em]">
                Try Slash Commands
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Inside Folio, just type <kbd className="px-1.5 py-0.5 rounded bg-white/15 text-cyan-200 font-mono text-xs">/</kbd> to insert blocks instantaneously. Click a command to preview it:
              </p>
              <div className="flex flex-wrap gap-2">
                {SLASH_DEMOS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addBlock(item)}
                      className="h-9 px-3 rounded-xl bg-white/8 hover:bg-white/16 border border-white/12 text-xs font-medium text-white inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-cyan-300" />
                      <span className="font-mono">{item.cmd}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setDemoBlocks([])}
                  className="h-9 px-3 rounded-xl text-xs text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#070A17] border border-white/10 p-5 sm:p-6 min-h-[210px] space-y-3">
              <div className="text-[11px] font-mono text-slate-500">
                // live preview canvas
              </div>
              {demoBlocks.length === 0 ? (
                <p className="text-sm text-slate-500 italic pt-4">
                  Click any slash command on the left to insert it here…
                </p>
              ) : (
                demoBlocks.map((b) => (
                  <div key={b.id} className={b.style}>
                    {b.html}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </Tilt3D>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/signup"
          className="h-12 px-7 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-[0_12px_36px_-8px_rgba(129,140,248,0.7)]"
        >
          Try the real editor free
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/showcase"
          className="h-12 px-6 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-white text-sm font-medium inline-flex items-center"
        >
          Explore 3D Diaries →
        </Link>
      </div>
    </div>
  );
}
