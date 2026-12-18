import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  await query(`DELETE FROM notes WHERE user_id = $1 AND is_trashed = TRUE`, [
    session.user.id,
  ]);

  return NextResponse.json({ ok: true });
}
