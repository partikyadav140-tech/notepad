import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { query } from "@/lib/db";
import { verifySameOrigin } from "@/lib/security";
import { logAuditEvent } from "@/lib/audit";

/**
 * Permanently removes notes that have been in Trash for more than 30 days.
 */
export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const res = await query<{ id: string }>(
    `DELETE FROM notes
     WHERE is_trashed = TRUE
       AND trashed_at IS NOT NULL
       AND trashed_at < NOW() - INTERVAL '30 days'
     RETURNING id`
  );

  const deletedCount = res.rowCount ?? res.rows.length;

  await logAuditEvent({
    actorId: session.user.id,
    actorUsername: session.user.username,
    action: "admin.trash_cleanup",
    targetType: "system",
    metadata: { deletedCount, retentionDays: 30 },
  });

  return NextResponse.json({ ok: true, deletedCount });
}
