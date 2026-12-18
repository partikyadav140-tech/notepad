import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { listAuditLogs } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const logs = await listAuditLogs();
  return NextResponse.json({ logs });
}
