"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Moon } from "lucide-react";
import { BrandLogo } from "./Logo";
import { useTheme } from "./ThemeProvider";

export function LandingHeader() {
  const { resolvedTheme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    void setTheme(resolvedTheme === "dark" ? "light" : "dark", false);
  };

  return (
    <header
      className={`sticky top-0 z-40 h-14 sm:h-16 transition-colors duration-200 safe-top ${
        scrolled
          ? "bg-[var(--bg)]/88 backdrop-blur-md border-b border-[var(--border)]"
          : "bg-[var(--bg)]/60 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <Link href="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Quiet desktop nav links */}
        <nav
          aria-label="Page sections"
          className="hidden md:flex items-center gap-6 text-[13.5px] text-[var(--text-secondary)]"
        >
          <a href="#preview" className="hover:text-[var(--text)] transition">
            Preview
          </a>
          <a href="#features" className="hover:text-[var(--text)] transition">
            Features
          </a>
          <a href="#privacy" className="hover:text-[var(--text)] transition">
            Privacy
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition cursor-pointer"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="w-[18px] h-[18px]" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </button>

          <Link
            href="/login"
            className="h-9 px-3 rounded-xl text-[13.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] inline-flex items-center transition"
          >
            Sign in
          </Link>

          <Link
            href="/signup"
            className="hidden sm:inline-flex h-9 px-3.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[13.5px] font-medium items-center transition"
          >
            Create account
          </Link>
        </div>
      </div>
    </header>
  );
}

export function LandingMobileStickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 380);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom,0px))] bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--border)] flex items-center gap-2.5">
      <Link
        href="/login"
        className="h-11 px-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-medium text-[var(--text)] inline-flex items-center justify-center shrink-0"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="flex-1 h-11 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center justify-center"
      >
        Start writing free
      </Link>
    </div>
  );
}
