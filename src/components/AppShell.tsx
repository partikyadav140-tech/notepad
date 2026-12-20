"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FileText,
  BookOpen,
  Star,
  Archive,
  Trash2,
  CalendarDays,
  Settings,
  Plus,
  Menu,
  X,
  LogOut,
  Loader2,
  Search,
} from "lucide-react";
import { BrandLogo } from "./Logo";
import { CommandPalette } from "./CommandPalette";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { todayIsoDate } from "@/lib/date";
import type { PublicUser } from "@/lib/types";

export interface NavCounts {
  all: number;
  favorites: number;
  archived: number;
  trash: number;
  diaries: number;
}

export function AppShell({
  user,
  counts,
  children,
  hideFab = false,
  newNoteDiaryId,
}: {
  user: PublicUser;
  counts: NavCounts;
  children: React.ReactNode;
  hideFab?: boolean;
  newNoteDiaryId?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        router.push("/notes/new");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const navItems = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/notes", label: "All Notes", icon: FileText, count: counts.all },
    { href: "/diaries", label: "My Diaries", icon: BookOpen, count: counts.diaries },
    { href: "/favorites", label: "Favorites", icon: Star, count: counts.favorites },
    { href: "/archived", label: "Archived", icon: Archive, count: counts.archived },
    { href: "/trash", label: "Trash", icon: Trash2, count: counts.trash },
    { href: "/calendar", label: "Calendar", icon: CalendarDays },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleCreateNote = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "",
          contentHtml: "<p></p>",
          diaryId: newNoteDiaryId ?? null,
          entryDate: todayIsoDate(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/notes/${data.note.id}`);
        router.refresh();
      } else {
        setCreating(false);
      }
    } catch {
      setCreating(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  const mobileTabs = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/notes", label: "Notes", icon: FileText },
    { href: "/diaries", label: "Diaries", icon: BookOpen },
    { href: "/calendar", label: "Calendar", icon: CalendarDays },
  ];

  return (
    <div className="min-h-dvh flex bg-[var(--bg)] text-[var(--text)] relative overflow-x-hidden">
      <AmbientBackdrop />

      {/* Desktop Left Glass Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 lg:w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] backdrop-blur-2xl sticky top-0 h-dvh z-20">
        <div className="h-15 px-5 flex items-center justify-between border-b border-[var(--border)]">
          <Link href="/dashboard" className="focus:outline-none">
            <BrandLogo />
          </Link>
        </div>

        <div className="p-3 space-y-2">
          <button
            type="button"
            onClick={handleCreateNote}
            disabled={creating}
            className="w-full h-10 rounded-xl folio-btn-gradient text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-65 cursor-pointer"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Note
          </button>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="w-full h-9 px-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] inline-flex items-center justify-between transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Quick jump…
            </span>
            <kbd className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--text-muted)]">
              Ctrl K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-1 space-y-0.5" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[14px] transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/20 via-violet-500/15 to-fuchsia-500/10 text-[var(--accent)] border border-[var(--border-strong)] font-medium shadow-sm"
                    : "text-[var(--text-secondary)] border border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === "number" && item.count > 0 && (
                  <span
                    className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-md ${
                      active
                        ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xs font-semibold uppercase shrink-0">
              {user.username.slice(0, 1)}
            </div>
            <span className="text-sm font-medium text-[var(--text)] truncate">
              {user.username}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/40 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="w-[78vw] max-w-[300px] h-full bg-[var(--surface)] border-r border-[var(--border)] flex flex-col safe-top safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border)]">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[15px] transition ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                      {item.label}
                    </span>
                    {typeof item.count === "number" && item.count > 0 && (
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xs font-semibold uppercase">
                  {user.username.slice(0, 1)}
                </div>
                <span className="text-sm font-medium truncate">{user.username}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] transition inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Mobile Compact Glass Top Header */}
        <header className="md:hidden sticky top-0 z-30 h-14 px-3 flex items-center justify-between bg-[var(--surface)] backdrop-blur-2xl border-b border-[var(--border)] safe-top">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 rounded-xl text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/dashboard" className="ml-0.5">
              <BrandLogo />
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/notes?focus=search"
              aria-label="Search notes"
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              <Search className="w-5 h-5" />
            </Link>
            <Link
              href="/settings"
              aria-label="Settings"
              className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center text-xs font-semibold uppercase"
            >
              {user.username.slice(0, 1)}
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Floating Create-Note Button */}
      {!hideFab && (
        <button
          type="button"
          onClick={handleCreateNote}
          disabled={creating}
          aria-label="Create new note"
          className="md:hidden fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-40 w-13 h-13 rounded-2xl folio-btn-gradient flex items-center justify-center cursor-pointer"
        >
          {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-6 h-6" />}
        </button>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] backdrop-blur-2xl border-t border-[var(--border)] safe-bottom"
      >
        <div className="grid grid-cols-4 h-15">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                  active ? "text-[var(--accent)]" : "text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.7} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
