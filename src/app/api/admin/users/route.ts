import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { listAdminUsers } from "@/lib/queries";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const users = await listAdminUsers(searchParams.get("q") || undefined);
  return NextResponse.json({ users });
}
