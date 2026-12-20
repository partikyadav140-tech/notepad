import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";
import { uuidSchema } from "@/lib/validation";
import { verifySameOrigin } from "@/lib/security";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  if (id === session.sessionId) {
    return NextResponse.json(
      { error: "Use Sign out to end your current session." },
      { status: 400 }
    );
  }

  const res = await query(
    `DELETE FROM sessions WHERE id = $1 AND user_id = $2 AND scope = 'user' RETURNING id`,
    [id, session.user.id]
  );

  if (res.rowCount === 0) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
