import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getUserSession();
  if (session) {
    redirect("/dashboard");
  }
  redirect("/login");
}
