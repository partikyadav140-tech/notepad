"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sparkles } from "lucide-react";
import { LogoMark } from "./Logo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/showcase", label: "3D Diaries" },
  { href: "/mobile", label: "Mobile" },
  { href: "/security", label: "Security" },
];

export function MarketingNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3 pb-2 bg-gradient-to-b from-[#070914]/90 via-[#070914]/60 to-transparent safe-top">
      <div className="max-w-6xl mx-auto rounded-2xl bg-[#0D1021]/80 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.75)] px-3.5 sm:px-5 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-2.5 shrink-0">
          <LogoMark className="w-7 h-7" />
          <span className="text-[16px] font-semibold tracking-[-0.02em] text-white">
            Folio
          </span>
        </Link>

        {/* Desktop Links */}
        <nav aria-label="Site navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-xl text-[13.5px] font-medium transition ${
                  active
                    ? "bg-white/14 text-white shadow-inner"
                    : "text-slate-300 hover:text-white hover:bg-white/8"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden sm:inline-flex h-9 px-3.5 rounded-xl text-[13.5px] font-medium text-slate-200 hover:text-white hover:bg-white/10 items-center transition"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="h-9 px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:brightness-110 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-[0_0_24px_-4px_rgba(129,140,248,0.65)] transition shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Get Started
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close navigation" : "Open navigation"}
            className="md:hidden w-9 h-9 rounded-xl bg-white/8 border border-white/10 text-white flex items-center justify-center cursor-pointer"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Dropdown */}
      {open && (
        <div className="md:hidden max-w-6xl mx-auto mt-2 rounded-2xl bg-[#0E1226]/95 backdrop-blur-xl border border-white/12 shadow-2xl p-2.5 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/30 to-fuchsia-500/20 text-white border border-indigo-400/30"
                    : "text-slate-300 hover:text-white hover:bg-white/8"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2 mt-1 border-t border-white/10 grid grid-cols-2 gap-2">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="h-10 rounded-xl border border-white/15 text-white text-sm font-medium flex items-center justify-center"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white text-sm font-semibold flex items-center justify-center"
            >
              Create account
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
