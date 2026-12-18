import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries, listUserNotes } from "@/lib/queries";
import { NotesExplorer } from "@/components/NotesExplorer";

export const dynamic = "force-dynamic";

export default async function TrashPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const [notes, diaries] = await Promise.all([
    listUserNotes(session.user.id, { scope: "trash" }),
    listUserDiaries(session.user.id),
  ]);

  return (
    <NotesExplorer
      title="Trash"
      subtitle="Restore notes anytime or delete them permanently"
      initialNotes={notes}
      diaries={diaries}
      mode="trash"
      showCreateButton={false}
      emptyTitle="Trash is empty"
      emptyDescription="Deleted notes appear here until you restore or permanently remove them."
    />
  );
}
