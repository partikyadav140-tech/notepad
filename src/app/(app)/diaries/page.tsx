import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { listUserDiaries } from "@/lib/queries";
import { DiariesClient } from "@/components/DiariesClient";

export const dynamic = "force-dynamic";

export default async function DiariesPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");
  const diaries = await listUserDiaries(session.user.id, { includeArchived: true });
  return <DiariesClient initialDiaries={diaries} />;
}
