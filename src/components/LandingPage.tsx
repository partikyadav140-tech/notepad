import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  PenLine,
  BookOpen,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { MarketingNav } from "./MarketingNav";
import { MarketingFooter } from "./MarketingFooter";
import { Interactive3DCanvas } from "./Interactive3DCanvas";
import { Hero3DStage } from "./Hero3DStage";
import { Tilt3D } from "./Tilt3D";

const PORTAL_PAGES = [
  {
    href: "/features",
    label: "Editor & Tools",
    desc: "Try Slash Commands (/), Version History, autosave, mood & exports.",
    icon: PenLine,
    gradient: "from-indigo-500 via-violet-500 to-fuchsia-500",
    border: "hover:border-indigo-400/50",
    glow: "group-hover:shadow-[0_20px_50px_-20px_rgba(99,102,241,0.55)]",
  },
  {
    href: "/showcase",
    label: "3D Diaries",
    desc: "Spin & open 5 vibrant 3D hardcover digital diaries.",
    icon: BookOpen,
    gradient: "from-cyan-400 via-sky-500 to-indigo-500",
    border: "hover:border-cyan-400/50",
    glow: "group-hover:shadow-[0_20px_50px_-20px_rgba(6,182,212,0.55)]",
  },
  {
    href: "/mobile",
    label: "Mobile & PWA",
    desc: "Interact with the 3D phone preview & install Folio on your Home Screen.",
    icon: Smartphone,
    gradient: "from-fuchsia-500 via-rose-500 to-amber-400",
    border: "hover:border-rose-400/50",
    glow: "group-hover:shadow-[0_20px_50px_-20px_rgba(244,63,94,0.55)]",
  },
  {
    href: "/security",
    label: "Security & Privacy",
    desc: "Inspect our 3D protection layers & honest administrator policy.",
    icon: ShieldCheck,
    gradient: "from-emerald-400 via-teal-500 to-cyan-500",
    border: "hover:border-emerald-400/50",
    glow: "group-hover:shadow-[0_20px_50px_-20px_rgba(16,185,129,0.55)]",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-[#070914] text-white flex flex-col overflow-x-hidden relative">
      {/* Vibrant Animated Aurora Mesh Background */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-indigo-600/35 blur-[110px] animate-aurora" />
        <div className="absolute top-1/4 -right-40 w-[440px] h-[440px] rounded-full bg-fuchsia-600/28 blur-[120px] animate-aurora-alt" />
        <div className="absolute -bottom-32 left-1/3 w-[520px] h-[360px] rounded-full bg-cyan-500/22 blur-[120px] animate-aurora" />
        <div className="absolute inset-0 cosmic-grid opacity-70" />
      </div>

      <MarketingNav />

      <main className="relative flex-1">
        {/* Hero Banner */}
        <section className="relative px-4 sm:px-6 pt-8 pb-12 sm:pt-14 sm:pb-16">
          <Interactive3DCanvas tint="indigo" />

          <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 backdrop-blur-md text-xs font-medium text-indigo-200">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                Next-Gen Notes &amp; Digital Diary
              </div>

              <h1 className="text-[36px] sm:text-[52px] lg:text-[58px] font-bold leading-[1.06] tracking-[-0.035em]">
                <span className="text-white">Write in </span>
                <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                  vivid depth.
                </span>
                <br />
                <span className="text-white">Keep every story.</span>
              </h1>

              <p className="text-[15.5px] sm:text-[17.5px] leading-relaxed text-slate-300 max-w-xl mx-auto lg:mx-0">
                A fast, mobile-first personal notebook with colorful 3D diaries, rich TipTap editing, offline-safe autosave, and zero email clutter.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/signup"
                  className="h-12 px-7 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:brightness-110 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_12px_36px_-8px_rgba(129,140,248,0.7)] transition"
                >
                  Start writing free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/showcase"
                  className="h-12 px-6 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 backdrop-blur-md text-white text-[15px] font-medium inline-flex items-center justify-center gap-2 transition"
                >
                  <BookOpen className="w-4 h-4 text-cyan-300" />
                  Open 3D Diaries
                </Link>
              </div>

              <p className="text-[12px] text-slate-400">
                Username &amp; password only · No email · No ads · Instant autosave
              </p>
            </div>

            {/* Right Interactive 3D Floating Notebook */}
            <div className="lg:col-span-6">
              <Hero3DStage />
            </div>
          </div>
        </section>

        {/* Explore Dedicated Pages (instead of an endless scroll dump!) */}
        <section className="relative px-4 sm:px-6 pt-4 pb-16 sm:pb-24">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
                  Explore Folio
                </h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  Every part of Folio has its own interactive showcase page.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PORTAL_PAGES.map((page) => {
                const Icon = page.icon;
                return (
                  <Tilt3D key={page.href} maxTilt={10} className="h-full">
                    <Link
                      href={page.href}
                      className={`group h-full flex flex-col justify-between p-5 rounded-2xl bg-[#0E1225]/85 backdrop-blur-xl border border-white/10 ${page.border} ${page.glow} transition duration-300`}
                    >
                      <div className="space-y-4">
                        <span
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${page.gradient} text-white flex items-center justify-center shadow-lg`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <h3 className="text-[16px] font-semibold text-white">
                            {page.label}
                          </h3>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                            {page.desc}
                          </p>
                        </div>
                      </div>
                      <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 group-hover:text-white group-hover:translate-x-1 transition">
                        Explore page
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  </Tilt3D>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
