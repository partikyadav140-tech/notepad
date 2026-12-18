import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const session = await getUserSession();
  if (session) {
    redirect("/dashboard");
  }
  return <AuthForm mode="signup" />;
}
