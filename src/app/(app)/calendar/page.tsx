import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserNotes } from "@/lib/queries";
import { CalendarClient } from "@/components/CalendarClient";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");
  const notes = await listUserNotes(session.user.id, {
    scope: "all",
    sort: "entry_date",
    limit: 500,
  });
  return <CalendarClient notes={notes} />;
}
