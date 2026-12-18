import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";
import { getSupabaseAdmin } from "@/lib/storage";
import { uuidSchema } from "@/lib/validation";
import { verifySameOrigin } from "@/lib/security";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function matchesImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png")
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === "image/gif") return buf.slice(0, 4).toString("ascii") === "GIF8";
  if (mime === "image/webp")
    return (
      buf.slice(0, 4).toString("ascii") === "RIFF" &&
      buf.slice(8, 12).toString("ascii") === "WEBP"
    );
  return false;
}

export async function GET(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const noteId = searchParams.get("noteId") || "";
  if (!uuidSchema.safeParse(noteId).success) {
    return NextResponse.json({ error: "Valid noteId is required." }, { status: 400 });
  }

  const res = await query<{
    id: string;
    note_id: string;
    storage_path: string;
    filename: string;
    mime_type: string;
    size_bytes: number;
    created_at: string | Date;
  }>(
    `SELECT id, note_id, storage_path, filename, mime_type, size_bytes, created_at
     FROM attachments
     WHERE user_id = $1 AND note_id = $2
     ORDER BY created_at DESC`,
    [session.user.id, noteId]
  );

  const supabase = getSupabaseAdmin();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "folio-exports";

  const attachments = await Promise.all(
    res.rows.map(async (row) => {
      let url = "";
      if (supabase) {
        const signed = await supabase.storage
          .from(bucket)
          .createSignedUrl(row.storage_path, 3600);
        url = signed.data?.signedUrl ?? "";
      }
      return {
        id: row.id,
        noteId: row.note_id,
        filename: row.filename,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        url,
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : new Date(row.created_at).toISOString(),
      };
    })
  );

  return NextResponse.json({
    attachments,
    storageConfigured: Boolean(supabase),
  });
}

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Image uploads require Supabase Storage (set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).",
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const noteId = String(formData.get("noteId") || "");
  if (!uuidSchema.safeParse(noteId).success) {
    return NextResponse.json({ error: "Valid noteId is required." }, { status: 400 });
  }

  // Verify ownership of the note
  const noteCheck = await query<{ id: string }>(
    `SELECT id FROM notes WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [noteId, session.user.id]
  );
  if (!noteCheck.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, and GIF images are allowed." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be smaller than 5 MB." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { error: "File content does not match a valid image format." },
      { status: 400 }
    );
  }

  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "folio-exports";
  const storagePath = `${session.user.id}/notes/${noteId}/${crypto.randomUUID()}.${ext}`;
  const safeName = file.name.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || `image.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: "Could not upload image to storage." }, { status: 500 });
  }

  const inserted = await query<{
    id: string;
    created_at: string | Date;
  }>(
    `INSERT INTO attachments (user_id, note_id, storage_path, filename, mime_type, size_bytes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, created_at`,
    [session.user.id, noteId, storagePath, safeName, file.type, buffer.byteLength]
  );

  const signed = await supabase.storage.from(bucket).createSignedUrl(storagePath, 3600);

  return NextResponse.json(
    {
      attachment: {
        id: inserted.rows[0].id,
        noteId,
        filename: safeName,
        mimeType: file.type,
        sizeBytes: buffer.byteLength,
        url: signed.data?.signedUrl ?? "",
        createdAt: new Date(inserted.rows[0].created_at).toISOString(),
      },
    },
    { status: 201 }
  );
}
