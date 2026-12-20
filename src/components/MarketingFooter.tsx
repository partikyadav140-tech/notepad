import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { LogoMark } from "./Logo";

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#060812] text-slate-300 mt-8">
      {/* Vibrant top gradient hairline */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/60 via-50% to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-48 rounded-full bg-gradient-to-r from-indigo-600/20 via-fuchsia-500/18 to-cyan-400/18 blur-[90px]"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <LogoMark className="w-8 h-8" />
              <span className="text-lg font-bold tracking-[-0.02em] text-white">
                Folio
              </span>
            </Link>
            <p className="text-[13.5px] leading-relaxed text-slate-400 max-w-sm">
              A vibrant, mobile-first private notes and digital diary platform — crafted for fast writing, colorful diaries, and everyday reflection.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium text-indigo-200">
              <Sparkles className="w-3 h-3 text-cyan-300" />
              No email · No ads · Instant autosave
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-white/90">
              Explore
            </h3>
            <ul className="space-y-2 text-[13.5px] text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-white transition">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/showcase" className="hover:text-white transition">
                  3D Diaries
                </Link>
              </li>
              <li>
                <Link href="/mobile" className="hover:text-white transition">
                  Mobile &amp; PWA
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-white transition">
                  Security
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-white/90">
              Account
            </h3>
            <ul className="space-y-2 text-[13.5px] text-slate-400">
              <li>
                <Link href="/signup" className="hover:text-white transition">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick CTA Card */}
          <div className="sm:col-span-2 lg:col-span-3">
            <div className="rounded-2xl p-4 bg-white/[0.04] border border-white/10 backdrop-blur-xl space-y-3">
              <div className="text-sm font-semibold text-white">
                Start your first diary today
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Sign up in seconds with only a username and password.
              </p>
              <Link
                href="/signup"
                className="w-full h-9 px-3.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:brightness-110 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_24px_-8px_rgba(129,140,248,0.65)] transition"
              >
                Start writing free
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left text-xs text-slate-400">
          <p>
            © {year} <span className="font-medium text-white/90">Folio</span>. All rights reserved.
          </p>
          <p>
            Designed and developed by{" "}
            <span className="font-semibold bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              Pratikk Yadav
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
