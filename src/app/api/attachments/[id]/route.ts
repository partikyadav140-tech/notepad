import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";
import { getSupabaseAdmin } from "@/lib/storage";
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
    return NextResponse.json({ error: "Invalid attachment ID." }, { status: 400 });
  }

  const deleted = await query<{ storage_path: string }>(
    `DELETE FROM attachments WHERE id = $1 AND user_id = $2 RETURNING storage_path`,
    [id, session.user.id]
  );

  if (!deleted.rows[0]) {
    return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "folio-exports";
    await supabase.storage
      .from(bucket)
      .remove([deleted.rows[0].storage_path])
      .catch(() => {});
  }

  return NextResponse.json({ ok: true });
}
