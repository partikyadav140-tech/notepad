import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries, listUserNotes } from "@/lib/queries";
import { NotesExplorer } from "@/components/NotesExplorer";

export const dynamic = "force-dynamic";

export default async function ArchivedPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const [notes, diaries] = await Promise.all([
    listUserNotes(session.user.id, { scope: "archived" }),
    listUserDiaries(session.user.id),
  ]);

  return (
    <NotesExplorer
      title="Archived"
      subtitle="Older notes tucked out of your main view"
      initialNotes={notes}
      diaries={diaries}
      mode="archived"
      showCreateButton={false}
      emptyTitle="Archive is empty"
      emptyDescription="Archive notes you want to keep for reference without cluttering your dashboard."
    />
  );
}
