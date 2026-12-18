import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { SettingsClient } from "@/components/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");
  return <SettingsClient user={session.user} />;
}
