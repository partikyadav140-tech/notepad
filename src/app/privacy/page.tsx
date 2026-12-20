import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/Logo";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";

export const metadata = {
  title: "Privacy Policy — Folio",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-[var(--bg)] text-[var(--text)] px-5 py-10 relative overflow-x-hidden">
      <AmbientBackdrop />
      <div className="relative z-10 max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/login"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>
        </div>

        <article className="rounded-2xl bg-[var(--surface)] backdrop-blur-2xl border border-[var(--border)] shadow-[var(--card-shadow)] p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text)] tracking-[-0.02em]">
              Privacy &amp; Data Access Policy
            </h1>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Last updated: December 2026
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-[15px] font-semibold text-[var(--text)]">
              1. Information We Collect
            </h2>
            <p>
              Folio only requires a username and password to create your account. We do not ask
              for your email address, phone number, or full name. We store the notes, diaries, tags,
              moods, dates, and optional image attachments you choose to save.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-[15px] font-semibold text-[var(--text)]">
              2. Isolation Between Users
            </h2>
            <p>
              Other users cannot view, search, edit, or delete your notes, diaries, or attachments.
              Every request is verified on the server against your authenticated session.
            </p>
          </section>

          <section className="space-y-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] p-4">
            <h2 className="text-[15px] font-semibold text-[var(--text)]">
              3. Administrator Access Disclosure
            </h2>
            <p>
              Authorized platform administrators can view user accounts, diaries, and notes through
              the separate, secured administrator panel for platform management, safety, and support.
              Do not assume notes are inaccessible to administrators. Administrative actions and
              note views are recorded in an audit log.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-[15px] font-semibold text-[var(--text)]">
              4. Sessions, Cookies &amp; Security
            </h2>
            <p>
              Passwords are stored using salted bcrypt hashing and are never kept in plaintext.
              Persistent sign-in uses secure HTTP-only cookies containing hashed server-side
              session tokens. Theme preferences are stored in a lightweight non-sensitive cookie.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-[15px] font-semibold text-[var(--text)]">
              5. Retention, Trash &amp; Exports
            </h2>
            <p>
              Deleted notes remain in Trash for up to 30 days so you can restore them, after which
              they are eligible for permanent deletion via scheduled cleanup. You can export your
              notes anytime as TXT, Markdown, HTML, PDF, or JSON from the editor or Settings.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
