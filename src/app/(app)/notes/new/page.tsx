import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries } from "@/lib/queries";
import { NewNoteTemplates } from "@/components/NewNoteTemplates";

export const dynamic = "force-dynamic";

export default async function NewNotePage() {
  const session = await getUserSession();
  if (!session) redirect("/login");
  const diaries = await listUserDiaries(session.user.id);
  return <NewNoteTemplates diaries={diaries} />;
}
