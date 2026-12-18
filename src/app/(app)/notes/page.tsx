import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries, listUserNotes } from "@/lib/queries";
import { NotesExplorer } from "@/components/NotesExplorer";

export const dynamic = "force-dynamic";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const sp = await searchParams;
  const [notes, diaries] = await Promise.all([
    listUserNotes(session.user.id, { scope: "all" }),
    listUserDiaries(session.user.id),
  ]);

  return (
    <NotesExplorer
      title="All Notes"
      subtitle={`${notes.length} ${notes.length === 1 ? "note" : "notes"}`}
      initialNotes={notes}
      diaries={diaries}
      autoFocusSearch={sp.focus === "search"}
      emptyTitle="No notes yet"
      emptyDescription="Write down an idea, checklist, or journal entry whenever inspiration strikes."
    />
  );
}
