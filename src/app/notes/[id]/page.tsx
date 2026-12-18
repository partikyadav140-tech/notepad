import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { getUserNote, listUserDiaries } from "@/lib/queries";
import { uuidSchema } from "@/lib/validation";
import { NoteEditor } from "@/components/NoteEditor";

export const dynamic = "force-dynamic";

export default async function NoteEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const [note, diaries] = await Promise.all([
    getUserNote(session.user.id, id),
    listUserDiaries(session.user.id),
  ]);

  if (!note) notFound();

  return <NoteEditor initialNote={note} diaries={diaries} />;
}
