import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { getUserSession } from "@/lib/session";
import { getUserDiary, listUserDiaries, listUserNotes } from "@/lib/queries";
import { uuidSchema } from "@/lib/validation";
import { NotesExplorer } from "@/components/NotesExplorer";

export const dynamic = "force-dynamic";

export default async function DiaryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const [diary, notes, allDiaries] = await Promise.all([
    getUserDiary(session.user.id, id),
    listUserNotes(session.user.id, { scope: "all", diaryId: id }),
    listUserDiaries(session.user.id),
  ]);

  if (!diary) notFound();

  return (
    <div className="space-y-4">
      <Link
        href="/diaries"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Diaries
      </Link>
      <NotesExplorer
        title={diary.name}
        subtitle={`${diary.description ? diary.description + " · " : ""}${notes.length} ${
          notes.length === 1 ? "entry" : "entries"
        } · Created ${diary.createdAt.slice(0, 10)}`}
        initialNotes={notes}
        diaries={allDiaries}
        defaultDiaryId={diary.id}
        emptyTitle="No entries in this diary"
        emptyDescription="Begin your first entry to start filling this diary."
        headerActions={
          <a
            href={`/api/export?diaryId=${diary.id}&format=md`}
            className="h-9 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </a>
        }
      />
    </div>
  );
}
