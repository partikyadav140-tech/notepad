import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries, listUserNotes, getUserWritingStreak, getUserMemories } from "@/lib/queries";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const [notes, diaries, streak, memories] = await Promise.all([
    listUserNotes(session.user.id, { scope: "all", limit: 60 }),
    listUserDiaries(session.user.id),
    getUserWritingStreak(session.user.id),
    getUserMemories(session.user.id),
  ]);

  return (
    <DashboardClient
      username={session.user.username}
      initialNotes={notes}
      diaries={diaries}
      streak={streak}
      memories={memories}
    />
  );
}
