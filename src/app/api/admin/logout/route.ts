import { NextResponse } from "next/server";
import { clearSessionCookie, revokeSessionByCookie } from "@/lib/session";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  await revokeSessionByCookie("admin");
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res, "admin", req);
  return res;
}
