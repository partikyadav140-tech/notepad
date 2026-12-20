"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Smartphone,
  Home,
  PenLine,
  CalendarDays,
  Sun,
  Moon,
  Flame,
  Check,
  Plus,
  ArrowRight,
  Download,
} from "lucide-react";
import { Tilt3D } from "./Tilt3D";

type PhoneScreen = "home" | "editor" | "calendar";

export function MobileShowcaseClient() {
  const [screen, setScreen] = useState<PhoneScreen>("home");
  const [phoneDark, setPhoneDark] = useState(true);

  const bg = phoneDark ? "bg-[#111318] text-[#F4F5F7]" : "bg-[#F8F9FB] text-[#202124]";
  const card = phoneDark ? "bg-[#191C23] border-[#292E38]" : "bg-white border-[#E9EBF0]";
  const muted = phoneDark ? "text-[#969DA9]" : "text-[#777E87]";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Copy + Install Guide */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-medium">
            <Smartphone className="w-3.5 h-3.5" />
            Built Mobile-First · Installable PWA
          </span>

          <h1 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.08]">
            A notebook that{" "}
            <span className="bg-gradient-to-r from-rose-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
              lives in your pocket.
            </span>
          </h1>

          <p className="text-[15px] sm:text-[17px] text-slate-300 max-w-xl mx-auto lg:mx-0">
            Designed around 360px–430px screens first with comfortable thumb navigation, keyboard-ready toolbars, and instant Home Screen launch on iPhone and Android.
          </p>

          {/* Interactive Phone Controls */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
            {(
              [
                { id: "home", label: "Home" },
                { id: "editor", label: "Editor" },
                { id: "calendar", label: "Calendar" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScreen(s.id)}
                className={`h-9 px-4 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  screen === s.id
                    ? "bg-gradient-to-r from-rose-500 to-violet-500 text-white shadow-lg"
                    : "bg-white/8 text-slate-300 border border-white/12 hover:bg-white/15"
                }`}
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPhoneDark((d) => !d)}
              className="h-9 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {phoneDark ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-indigo-300" />}
              {phoneDark ? "Light" : "Dark"}
            </button>
          </div>

          {/* Install Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
            <div className="rounded-2xl bg-[#0D1124]/85 border border-white/10 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-sky-300" />
                iPhone (Safari)
              </div>
              <p className="text-[12px] text-slate-300 leading-relaxed">
                Open Folio → tap <strong>Share</strong> → choose <strong>Add to Home Screen</strong>.
              </p>
            </div>
            <div className="rounded-2xl bg-[#0D1124]/85 border border-white/10 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-emerald-300" />
                Android (Chrome)
              </div>
              <p className="text-[12px] text-slate-300 leading-relaxed">
                Open Folio → tap menu (<strong>⋮</strong>) → tap <strong>Install app</strong>.
              </p>
            </div>
          </div>

          <div className="pt-1 flex justify-center lg:justify-start">
            <Link
              href="/signup"
              className="h-12 px-7 rounded-2xl bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-[0_12px_36px_-8px_rgba(244,63,94,0.65)]"
            >
              Launch Folio on your phone
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Interactive 3D Phone */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-8 rounded-full bg-gradient-to-tr from-rose-500/35 via-fuchsia-500/30 to-indigo-500/35 blur-3xl pointer-events-none"
            />
            <Tilt3D maxTilt={15} initialRotateX={5} initialRotateY={-12}>
              <div className="relative w-[290px] sm:w-[310px] h-[590px] rounded-[44px] p-3 bg-gradient-to-b from-slate-700 via-slate-900 to-slate-800 shadow-[0_36px_90px_-20px_rgba(0,0,0,0.85)] border border-white/20">
                {/* Notch */}
                <div className="w-24 h-5 rounded-b-2xl bg-black mx-auto mb-1" />

                {/* Screen */}
                <div
                  className={`relative h-[535px] rounded-[34px] overflow-hidden flex flex-col transition-colors duration-300 ${bg}`}
                >
                  {/* Screen Body */}
                  <div className="flex-1 p-4 space-y-4 overflow-hidden">
                    {screen === "home" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className={`text-[11px] ${muted}`}>Good evening</div>
                            <div className="text-base font-semibold">Your workspace</div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 text-[10px] font-semibold">
                            <Flame className="w-3 h-3" /> 8d
                          </span>
                        </div>
                        <div className={`h-9 rounded-xl border px-3 flex items-center text-xs ${card} ${muted}`}>
                          Search notes…
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className={`p-3 rounded-xl border ${card}`}>
                            <div className="w-6 h-6 rounded-lg bg-[#5B67E8] mb-2" />
                            <div className="text-xs font-semibold">Personal</div>
                            <div className={`text-[10px] ${muted}`}>24 entries</div>
                          </div>
                          <div className={`p-3 rounded-xl border ${card}`}>
                            <div className="w-6 h-6 rounded-lg bg-[#0EA5E9] mb-2" />
                            <div className="text-xs font-semibold">Travel Log</div>
                            <div className={`text-[10px] ${muted}`}>9 entries</div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className={`p-3 rounded-xl border ${card}`}>
                            <div className="text-xs font-semibold">Sunday reflection</div>
                            <div className={`text-[11px] line-clamp-2 mt-0.5 ${muted}`}>
                              Quiet coffee morning before starting the week…
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border ${card}`}>
                            <div className="text-xs font-semibold">Packing checklist</div>
                            <div className={`text-[11px] mt-0.5 ${muted}`}>
                              3 of 5 items checked
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {screen === "editor" && (
                      <>
                        <div className={`flex items-center justify-between text-[11px] pb-2 border-b ${phoneDark ? "border-[#292E38]" : "border-[#E9EBF0]"}`}>
                          <span className={muted}>← Back</span>
                          <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                            <Check className="w-3 h-3" /> Saved
                          </span>
                        </div>
                        <div className="flex gap-1.5 text-[11px] font-semibold">
                          {["B", "I", "U", "H1", "✓"].map((k, i) => (
                            <span
                              key={k}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
                                i === 4 ? "bg-[#5B67E8]/20 text-[#818CF8] border-[#5B67E8]/40" : card
                              }`}
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                        <div className="text-lg font-bold tracking-tight pt-1">
                          Evening gratitude
                        </div>
                        <div className={`text-[11px] ${muted}`}>Dec 20 · 🙏 Grateful · 1 min read</div>
                        <p className={`text-[13px] leading-relaxed ${muted}`}>
                          Took a long walk under cool evening skies. Writing down the good moments keeps them vivid for years.
                        </p>
                      </>
                    )}

                    {screen === "calendar" && (
                      <>
                        <div className="text-base font-semibold">December 2026</div>
                        <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
                          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                            <div key={i} className={muted}>{d}</div>
                          ))}
                          {Array.from({ length: 28 }, (_, i) => {
                            const has = [2, 5, 6, 9, 12, 14, 18, 19, 20].includes(i + 1);
                            const sel = i + 1 === 20;
                            return (
                              <div
                                key={i}
                                className={`h-8 rounded-lg flex flex-col items-center justify-center ${
                                  sel
                                    ? "bg-[#5B67E8] text-white font-semibold"
                                    : has
                                    ? "bg-[#5B67E8]/15 text-[#818CF8]"
                                    : ""
                                }`}
                              >
                                {i + 1}
                              </div>
                            );
                          })}
                        </div>
                        <div className={`p-3 rounded-xl border ${card}`}>
                          <div className="text-xs font-semibold">Dec 20 · 2 entries</div>
                          <div className={`text-[11px] mt-0.5 ${muted}`}>
                            Sunday reflection · Evening gratitude
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Floating FAB */}
                  <div className="absolute right-4 bottom-16 w-11 h-11 rounded-2xl bg-[#5B67E8] text-white shadow-lg flex items-center justify-center">
                    <Plus className="w-5 h-5" />
                  </div>

                  {/* Bottom Tab Bar */}
                  <div className={`h-13 border-t grid grid-cols-3 text-[10px] ${card}`}>
                    {[
                      { id: "home", label: "Home", icon: Home },
                      { id: "editor", label: "Write", icon: PenLine },
                      { id: "calendar", label: "Calendar", icon: CalendarDays },
                    ].map((t) => {
                      const Icon = t.icon;
                      const active = screen === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setScreen(t.id as PhoneScreen)}
                          className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                            active ? "text-[#818CF8] font-semibold" : muted
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Tilt3D>
          </div>
        </div>
      </div>
    </div>
  );
}
