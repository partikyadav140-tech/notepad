import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { query } from "./db";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}

export async function archiveExportToStorage(params: {
  userId: string;
  filename: string;
  content: string;
  contentType: string;
  format: string;
}): Promise<{ stored: boolean; path: string | null }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { stored: false, path: null };

  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "folio-exports";
  const storagePath = `${params.userId}/${Date.now()}-${params.filename}`;
  const buffer = Buffer.from(params.content, "utf-8");

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: params.contentType,
      upsert: false,
    });

  if (error) {
    return { stored: false, path: null };
  }

  await query(
    `INSERT INTO exports (user_id, storage_path, format, size_bytes)
     VALUES ($1, $2, $3, $4)`,
    [params.userId, storagePath, params.format, buffer.byteLength]
  ).catch(() => {});

  return { stored: true, path: storagePath };
}
