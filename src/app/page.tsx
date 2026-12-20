import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { LandingPage } from "@/components/LandingPage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getUserSession();
  if (session) {
    redirect("/dashboard");
  }
  return <LandingPage />;
}
