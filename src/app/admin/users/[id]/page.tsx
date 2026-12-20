import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Shield } from "lucide-react";
import { getAdminSession } from "@/lib/session";
import { query } from "@/lib/db";
import { listAdminDiaries, listAdminNotes } from "@/lib/queries";
import { uuidSchema } from "@/lib/validation";
import { formatFullTimestamp } from "@/lib/date";
import { mapUserRow, type UserRow } from "@/lib/mappers";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const userRes = await query<UserRow>(
    `SELECT id, username, role, theme, is_suspended, last_login_at, created_at, updated_at
     FROM users
     WHERE id = $1 AND role = 'user'
     LIMIT 1`,
    [id]
  );
  if (!userRes.rows[0]) notFound();

  const user = mapUserRow(userRes.rows[0]);
  const [diaries, notes] = await Promise.all([
    listAdminDiaries({ userId: id }),
    listAdminNotes({ userId: id, status: "all" }),
  ]);

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)] relative overflow-x-hidden">
      <AmbientBackdrop variant="emerald" />
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[var(--surface)] backdrop-blur-2xl border-b border-[var(--border)] flex items-center gap-3">
        <Link
          href="/admin"
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
          aria-label="Back to admin panel"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <Shield className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-sm font-semibold truncate">@{user.username}</span>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-xs text-[var(--text-muted)]">Status</div>
            <div className="mt-1 font-medium">
              {user.isSuspended ? "Suspended" : "Active"}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Registered</div>
            <div className="mt-1 font-medium">{formatFullTimestamp(user.createdAt)}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Last login</div>
            <div className="mt-1 font-medium">
              {user.lastLoginAt ? formatFullTimestamp(user.lastLoginAt) : "Never"}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Content</div>
            <div className="mt-1 font-medium tabular-nums">
              {notes.length} notes · {diaries.length} diaries
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Diaries ({diaries.length})
          </h2>
          {diaries.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No diaries created.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {diaries.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-sm font-semibold truncate">{d.name}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                    {d.description || "No description"}
                  </p>
                  <div className="mt-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                    {d.noteCount} {d.noteCount === 1 ? "note" : "notes"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Notes ({notes.length})
          </h2>
          {notes.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No notes written yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notes.map((n) => (
                <article
                  key={n.id}
                  className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[15px] font-semibold text-[var(--text)]">
                      {n.title.trim() || "Untitled note"}
                    </h3>
                    <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--text-muted)] shrink-0">
                      {n.isTrashed ? "Trash" : n.isArchived ? "Archived" : "Active"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {n.diaryName ? `${n.diaryName} · ` : ""}
                    {n.entryDate} · {n.wordCount} words · Updated{" "}
                    {formatFullTimestamp(n.updatedAt)}
                  </p>
                  <div
                    className="pt-2 text-sm leading-relaxed text-[var(--text)] folio-prose"
                    dangerouslySetInnerHTML={{ __html: n.contentHtml }}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
