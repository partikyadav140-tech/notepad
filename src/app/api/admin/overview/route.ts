import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { getAdminOverview } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const overview = await getAdminOverview();
  return NextResponse.json({ overview });
}
