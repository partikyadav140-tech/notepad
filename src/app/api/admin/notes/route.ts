import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { listAdminNotes } from "@/lib/queries";
import { uuidSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const rawStatus = searchParams.get("status");
  const status =
    rawStatus === "active" || rawStatus === "archived" || rawStatus === "trash"
      ? rawStatus
      : "all";

  const userId = searchParams.get("userId") || undefined;
  if (userId && !uuidSchema.safeParse(userId).success) {
    return NextResponse.json({ error: "Invalid userId filter." }, { status: 400 });
  }
  const diaryId = searchParams.get("diaryId") || undefined;
  if (diaryId && !uuidSchema.safeParse(diaryId).success) {
    return NextResponse.json({ error: "Invalid diaryId filter." }, { status: 400 });
  }

  const notes = await listAdminNotes({
    search: searchParams.get("q") || undefined,
    userId,
    diaryId,
    status,
  });

  return NextResponse.json({ notes });
}
