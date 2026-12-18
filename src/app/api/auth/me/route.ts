import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";

export async function GET() {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session.user });
}
