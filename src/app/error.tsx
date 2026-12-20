"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center bg-[var(--bg)] text-[var(--text)]">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
        Something went wrong
      </p>
      <h1 className="mt-2 text-xl font-semibold">We couldn&apos;t load this page</h1>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-sm">
        Your saved notes are safe. Try reloading, or return to your dashboard.
      </p>
      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Try again
        </button>
        <Link
          href="/dashboard"
          className="h-9 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-sm font-medium inline-flex items-center gap-1.5"
        >
          <Home className="w-4 h-4" />
          Dashboard
        </Link>
      </div>
    </main>
  );
}
