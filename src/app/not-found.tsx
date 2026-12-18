import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center bg-[var(--bg)] text-[var(--text)]">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
        404
      </p>
      <h1 className="mt-2 text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        This note or page may have been moved or deleted.
      </p>
      <Link
        href="/dashboard"
        className="mt-5 h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center"
      >
        Back to workspace
      </Link>
    </main>
  );
}
