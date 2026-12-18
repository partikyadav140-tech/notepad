import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import {
  getAdminOverview,
  listAdminDiaries,
  listAdminNotes,
  listAdminUsers,
  listAuditLogs,
} from "@/lib/queries";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminActivityPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const [overview, users, notes, diaries, logs] = await Promise.all([
    getAdminOverview(),
    listAdminUsers(),
    listAdminNotes({ status: "all" }),
    listAdminDiaries({}),
    listAuditLogs(),
  ]);
  return (
    <AdminDashboard
      adminUsername={session.user.username}
      overview={overview}
      initialUsers={users}
      initialNotes={notes}
      initialDiaries={diaries}
      initialLogs={logs}
      initialTab="logs"
    />
  );
}
