"use client";

import React, { useState } from "react";
import {
  Check,
  Flame,
  Sparkles,
  BookOpen,
  Bold,
  Italic,
  Heading2,
  Quote,
  ListChecks,
  WifiOff,
  History,
} from "lucide-react";
import { Tilt3D } from "./Tilt3D";

export function Hero3DStage() {
  const [checked, setChecked] = useState<boolean[]>([true, true, false]);
  const [mood, setMood] = useState("😊 Happy");

  const items = [
    "Morning coffee & quiet thoughts",
    "Plan weekend road trip notes",
    "Write tonight's gratitude entry",
  ];

  const moods = ["😊 Happy", "😌 Calm", "🙏 Grateful", "🎯 Focused"];

  return (
    <div className="relative w-full max-w-[420px] lg:max-w-[540px] mx-auto pt-6 pb-8 px-2 sm:px-6 select-none">
      {/* Ground glow under 3D stage */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 bottom-0 h-44 rounded-full bg-gradient-to-r from-indigo-600/35 via-fuchsia-500/30 to-cyan-400/30 blur-3xl pointer-events-none"
      />

      <Tilt3D maxTilt={13} initialRotateX={6} initialRotateY={-10} className="w-full">
        <div className="relative preserve-3d rounded-[26px] p-[1.5px] bg-gradient-to-br from-indigo-400/70 via-fuchsia-400/40 to-cyan-300/60 shadow-[0_30px_90px_-20px_rgba(99,102,241,0.55)]">
          {/* Main 3D Glass Notebook Card */}
          <div className="relative preserve-3d rounded-[25px] bg-[#0F1327]/95 backdrop-blur-2xl overflow-hidden text-left">
            {/* Top Toolbar */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.03]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-300/90" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                {[Bold, Italic, Heading2, ListChecks, Quote].map((Icon, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${
                      i === 3 ? "bg-indigo-500/30 text-indigo-300" : ""
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                <Check className="w-3 h-3" />
                Saved
              </span>
            </div>

            {/* Inside Note Content */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/25 font-medium inline-flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  Personal Diary
                </span>
                <span className="text-slate-400">Sunday, Dec 20</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] bg-gradient-to-r from-white via-indigo-100 to-cyan-100 bg-clip-text text-transparent">
                A calmer way to capture life.
              </h3>

              <p className="text-[13px] leading-relaxed text-slate-300">
                Every thought stays cleanly organized with slash commands, instant autosave, and vibrant diaries built for mobile first.
              </p>

              {/* Interactive Checklist */}
              <div className="space-y-2 pt-1">
                {items.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setChecked((prev) =>
                        prev.map((v, i) => (i === idx ? !v : v))
                      )
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/8 transition text-left cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition ${
                        checked[idx]
                          ? "bg-gradient-to-br from-indigo-400 to-cyan-400 text-[#090C1B]"
                          : "border border-slate-500"
                      }`}
                    >
                      {checked[idx] && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    <span
                      className={`text-[12.5px] ${
                        checked[idx]
                          ? "line-through text-slate-400"
                          : "text-slate-100"
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Interactive Mood Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {moods.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                      mood === m
                        ? "bg-gradient-to-r from-fuchsia-500/80 to-indigo-500/80 text-white shadow-[0_0_16px_-2px_rgba(232,121,249,0.7)]"
                        : "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Floating 3D Layer Badge — Top Left */}
          <div
            style={{ transform: "translateZ(56px)" }}
            className="hidden sm:flex absolute -top-5 -left-6 animate-float-slow items-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500/90 to-rose-500/90 text-white text-xs font-semibold shadow-[0_12px_30px_-8px_rgba(244,63,94,0.7)] border border-white/25"
          >
            <Flame className="w-4 h-4 fill-white" />
            12-day streak
          </div>

          {/* Floating 3D Layer Badge — Top Right */}
          <div
            style={{ transform: "translateZ(68px)" }}
            className="hidden sm:flex absolute -top-4 -right-5 animate-float-mid items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-500/90 to-cyan-500/90 text-[#051314] text-xs font-bold shadow-[0_12px_30px_-8px_rgba(16,185,129,0.65)] border border-white/30"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-synced
          </div>

          {/* Floating 3D Layer Badge — Bottom Left */}
          <div
            style={{ transform: "translateZ(52px)" }}
            className="hidden sm:flex absolute -bottom-5 left-6 items-center gap-2 px-3 py-1.5 rounded-xl bg-[#131836]/95 backdrop-blur-xl text-cyan-200 text-[11px] font-medium border border-cyan-400/30 shadow-xl"
          >
            <History className="w-3.5 h-3.5 text-cyan-300" />
            25 snapshots saved
          </div>

          {/* Floating 3D Layer Badge — Bottom Right */}
          <div
            style={{ transform: "translateZ(60px)" }}
            className="hidden sm:flex absolute -bottom-4 -right-3 items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181230]/95 backdrop-blur-xl text-fuchsia-200 text-[11px] font-medium border border-fuchsia-400/30 shadow-xl"
          >
            <WifiOff className="w-3.5 h-3.5 text-fuchsia-300" />
            Offline draft safe
          </div>
        </div>
      </Tilt3D>

      <p className="mt-4 text-center text-[11.5px] text-slate-400">
        Move your cursor or drag to tilt in 3D · Tap checklist &amp; moods
      </p>
    </div>
  );
}
