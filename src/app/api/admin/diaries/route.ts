import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { listAdminDiaries } from "@/lib/queries";
import { uuidSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || undefined;
  if (userId && !uuidSchema.safeParse(userId).success) {
    return NextResponse.json({ error: "Invalid userId filter." }, { status: 400 });
  }

  const diaries = await listAdminDiaries({
    search: searchParams.get("q") || undefined,
    userId,
  });

  return NextResponse.json({ diaries });
}
