import { NextResponse } from "next/server";
import { getUserSession, attachThemeCookie } from "@/lib/session";
import { query } from "@/lib/db";
import { updateThemeSchema } from "@/lib/validation";
import { verifySameOrigin } from "@/lib/security";

export async function PATCH(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = updateThemeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid theme preference." }, { status: 400 });
  }

  await query(`UPDATE users SET theme = $1, updated_at = NOW() WHERE id = $2`, [
    parsed.data.theme,
    session.user.id,
  ]);

  const res = NextResponse.json({ theme: parsed.data.theme });
  attachThemeCookie(res, parsed.data.theme, req);
  return res;
}
