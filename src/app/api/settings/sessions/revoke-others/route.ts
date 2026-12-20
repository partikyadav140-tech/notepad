import { NextResponse } from "next/server";
import { getUserSession, revokeAllUserSessions } from "@/lib/session";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  await revokeAllUserSessions(session.user.id, session.sessionId);
  return NextResponse.json({ ok: true });
}
