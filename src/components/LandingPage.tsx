import Link from "next/link";
import {
  ArrowRight,
  UserCheck,
  PenLine,
  FolderKanban,
  Shield,
  Smartphone,
  SunMoon,
  Laptop,
  Check,
  Keyboard,
} from "lucide-react";
import { BrandLogo } from "./Logo";
import { LandingHeader, LandingMobileStickyCta } from "./LandingHeader";
import { LandingPreview } from "./LandingPreview";

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <LandingHeader />

      <main className="flex-1">
        {/* Hero Section — Mobile-first above the fold */}
        <section className="px-4 sm:px-6 pt-10 pb-10 sm:pt-16 sm:pb-14">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11.5px] font-medium text-[var(--text-secondary)]">
              Private Notes &amp; Digital Diary
            </span>

            <h1 className="mt-5 text-[32px] sm:text-[46px] lg:text-[54px] font-semibold leading-[1.12] tracking-[-0.035em] text-[var(--text)]">
              A quiet place to think, write, and remember.
            </h1>

            <p className="mt-4 text-[15px] sm:text-[17.5px] leading-relaxed text-[var(--text-secondary)] max-w-xl mx-auto">
              Fast notes, multiple digital diaries, and calm journaling — built for your phone first, with no email required.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 max-w-sm sm:max-w-none mx-auto">
              <Link
                href="/signup"
                className="h-12 sm:h-11 px-6 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[15px] sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition"
              >
                Start writing free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="h-12 sm:h-11 px-6 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] text-[15px] sm:text-sm font-medium inline-flex items-center justify-center transition"
              >
                Sign in
              </Link>
            </div>

            <p className="mt-4 text-[12px] text-[var(--text-muted)]">
              Username &amp; password only · No email, no ads, no AI clutter
            </p>
          </div>
        </section>

        {/* Interactive Product Preview */}
        <section id="preview" className="px-4 sm:px-6 pb-16 sm:pb-24 scroll-mt-20">
          <LandingPreview />
        </section>

        {/* Three Core Pillars */}
        <section className="px-4 sm:px-6 py-12 sm:py-16 border-y border-[var(--border)] bg-[var(--surface)]/55">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-8">
            {[
              {
                icon: UserCheck,
                title: "Simple account setup",
                desc: "Create an account in seconds with just a username and password — nothing else requested.",
              },
              {
                icon: PenLine,
                title: "Made for real writing",
                desc: "Rich formatting, slash commands (/), checklists, focus mode, and reliable autosave.",
              },
              {
                icon: FolderKanban,
                title: "Effortlessly organized",
                desc: "Separate diaries, color labels, tags, favorites, calendar browsing, and instant Ctrl+K search.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex md:flex-col items-start gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[var(--text)]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section id="features" className="px-4 sm:px-6 py-16 sm:py-24 scroll-mt-16">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.025em] text-[var(--text)]">
                Everything a personal notebook needs.
              </h2>
              <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-[var(--text-secondary)]">
                Thoughtful tools tucked cleanly out of your way until you reach for them.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Card 1 */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
                <div className="h-16 rounded-xl bg-[var(--bg)] border border-[var(--border)] px-3 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="font-semibold tracking-wider text-[var(--text)]">
                    B &nbsp;<em>I</em>&nbsp; H1 &nbsp;H2 &nbsp;✓
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    Focus
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text)]">
                    Distraction-free editor
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    Headings, lists, checklists, quotes, links, slash commands, in-note find, and Focus Mode.
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
                <div className="h-16 rounded-xl bg-[var(--bg)] border border-[var(--border)] px-3 flex flex-col justify-center gap-1.5 text-[11.5px]">
                  <span className="flex items-center gap-2 text-[var(--text)]">
                    <span className="w-2 h-2 rounded-full bg-[#5B67E8]" />
                    Personal Diary
                  </span>
                  <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <span className="w-2 h-2 rounded-full bg-[#0EA5E9]" />
                    Travel Log
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text)]">
                    Multiple digital diaries
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    Organize journals by color and icon. Archive old diaries anytime without losing entries.
                  </p>
                </div>
              </div>

              {/* Card 3 */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
                <div className="h-16 rounded-xl bg-[var(--bg)] border border-[var(--border)] px-3 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Saving…</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--success)]">
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text)]">
                    Autosave &amp; draft recovery
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    Serialized background saves, offline draft protection, and automatic retry when back online.
                  </p>
                </div>
              </div>

              {/* Card 4 */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
                <div className="h-16 rounded-xl bg-[var(--bg)] border border-[var(--border)] px-3 flex items-center justify-between text-[11.5px]">
                  <div>
                    <div className="font-medium text-[var(--text)]">Snapshot · 14:20</div>
                    <div className="text-[var(--text-muted)]">248 words</div>
                  </div>
                  <span className="text-[var(--accent)] font-medium">Restore</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text)]">
                    Version history
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    Automatic snapshots while you edit plus one-tap restore — your current text is always backed up first.
                  </p>
                </div>
              </div>

              {/* Card 5 */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
                <div className="h-16 rounded-xl bg-[var(--bg)] border border-[var(--border)] px-3 flex items-center justify-between text-[11.5px]">
                  <div className="flex items-center gap-1.5">
                    {["M", "T", "W", "T", "F"].map((d, i) => (
                      <span
                        key={i}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-medium ${
                          i < 4
                            ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                  <span className="text-sm">😊</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text)]">
                    Calendar, mood &amp; memories
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    Browse entries by date, track daily moods gently, use built-in prompts, and revisit past years.
                  </p>
                </div>
              </div>

              {/* Card 6 */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
                <div className="h-16 rounded-xl bg-[var(--bg)] border border-[var(--border)] px-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {[".md", ".txt", ".pdf", ".json"].map((ext) => (
                    <span
                      key={ext}
                      className="px-2 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)]"
                    >
                      {ext}
                    </span>
                  ))}
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text)]">
                    Portable exports
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    Export single notes, entire diaries, or your complete archive anytime with zero lock-in.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile-First Spotlight */}
        <section className="px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="max-w-5xl mx-auto rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-3">
              <span className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[var(--accent)]">
                Mobile-first craft
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.025em] leading-tight text-[var(--text)]">
                Feels like a native notebook on your phone.
              </h2>
              <p className="text-[14px] sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Designed around 360px–430px screens first, with comfortable thumb navigation, sticky keyboard-ready formatting controls, and zero horizontal scrolling.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: Smartphone, title: "Installable PWA", desc: "Add straight to your iPhone or Android Home Screen." },
                { icon: Keyboard, title: "Keyboard-friendly", desc: "Formatting bar stays reachable while typing." },
                { icon: SunMoon, title: "Light & dark mode", desc: "Instant switch with zero screen flash." },
                { icon: Laptop, title: "Active devices", desc: "See signed-in browsers and sign out remotely." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5"
                  >
                    <Icon className="w-4 h-4 text-[var(--accent)]" />
                    <div className="text-[13.5px] font-semibold text-[var(--text)]">
                      {item.title}
                    </div>
                    <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Honest Privacy & Transparency Card */}
        <section id="privacy" className="px-4 sm:px-6 pb-16 sm:pb-24 scroll-mt-20">
          <div className="max-w-3xl mx-auto rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-9 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5" />
              </span>
              <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[var(--text)]">
                Simple, honest privacy.
              </h2>
            </div>
            <ul className="space-y-2.5 text-[14px] text-[var(--text-secondary)] leading-relaxed">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--success)] mt-1 shrink-0" />
                <span>
                  <strong className="text-[var(--text)] font-medium">Minimal account:</strong> only a username and password — no email address, phone number, or tracking ads.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--success)] mt-1 shrink-0" />
                <span>
                  <strong className="text-[var(--text)] font-medium">Isolated between users:</strong> other users can never read, search, or modify your notes or diaries.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--success)] mt-1 shrink-0" />
                <span>
                  <strong className="text-[var(--text)] font-medium">Secure sessions:</strong> bcrypt password hashing and HTTP-only session cookies with remote revocation.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--text-muted)] mt-1 shrink-0" />
                <span>
                  <strong className="text-[var(--text)] font-medium">Transparent administration:</strong> authorized platform administrators can view content for platform management and safety, recorded in an audit log.{" "}
                  <Link href="/privacy" className="text-[var(--accent)] hover:underline">
                    Read Privacy Policy →
                  </Link>
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="px-4 sm:px-6 pb-20 sm:pb-24">
          <div className="max-w-3xl mx-auto text-center rounded-3xl bg-[var(--accent-soft)] border border-[var(--accent)]/15 px-6 py-12 sm:py-14 space-y-4">
            <h2 className="text-[24px] sm:text-[32px] font-semibold tracking-[-0.025em] text-[var(--text)]">
              Ready for your first page?
            </h2>
            <p className="text-[14.5px] text-[var(--text-secondary)] max-w-md mx-auto">
              Create your account in seconds and start writing on phone or desktop.
            </p>
            <div className="pt-2 flex flex-col items-center gap-3">
              <Link
                href="/signup"
                className="w-full sm:w-auto h-12 sm:h-11 px-7 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[15px] sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition"
              >
                Create your free account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text)] transition"
              >
                Already have an account?{" "}
                <span className="text-[var(--accent)] font-medium hover:underline">Sign in</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer (never links /admin) */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/60 px-4 sm:px-6 py-8 pb-24 sm:pb-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--text-secondary)]">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline text-[var(--text-muted)]">·</span>
            <span className="hidden sm:inline text-[var(--text-muted)]">
              Private notes &amp; digital diaries.
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-[var(--text)] transition">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-[var(--text)] transition">
              Create account
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text)] transition">
              Privacy Policy
            </Link>
          </div>
        </div>
        <div className="max-w-5xl mx-auto mt-5 text-center sm:text-left text-[11.5px] text-[var(--text-muted)]">
          © {new Date().getFullYear()} Folio
        </div>
      </footer>

      <LandingMobileStickyCta />
    </div>
  );
}
