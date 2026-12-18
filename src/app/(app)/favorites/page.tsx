import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries, listUserNotes } from "@/lib/queries";
import { NotesExplorer } from "@/components/NotesExplorer";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const [notes, diaries] = await Promise.all([
    listUserNotes(session.user.id, { scope: "favorites" }),
    listUserDiaries(session.user.id),
  ]);

  return (
    <NotesExplorer
      title="Favorites"
      subtitle="Notes and entries you starred for quick access"
      initialNotes={notes}
      diaries={diaries}
      showCreateButton={false}
      emptyTitle="No favorites yet"
      emptyDescription="Star any note or diary entry to keep it close at hand."
    />
  );
}
