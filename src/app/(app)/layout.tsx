import React from "react";
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { getUserCounts } from "@/lib/queries";
import { AppShell } from "@/components/AppShell";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getUserSession();
  if (!session) {
    redirect("/login");
  }
  const counts = await getUserCounts(session.user.id);
  return (
    <AppShell user={session.user} counts={counts}>
      {children}
    </AppShell>
  );
}
