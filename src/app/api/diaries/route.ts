import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { listUserDiaries } from "@/lib/queries";
import { query } from "@/lib/db";
import { createDiarySchema } from "@/lib/validation";
import { mapDiaryRow, type DiaryRow } from "@/lib/mappers";
import { verifySameOrigin } from "@/lib/security";

export async function GET(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const includeArchived = searchParams.get("includeArchived") === "true";
  const diaries = await listUserDiaries(session.user.id, { includeArchived });
  return NextResponse.json({ diaries });
}

export async function POST(req: Request) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = createDiarySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid diary data." },
      { status: 400 }
    );
  }

  const res = await query<DiaryRow>(
    `INSERT INTO diaries (user_id, name, description, color, icon)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *, 0 AS note_count`,
    [
      session.user.id,
      parsed.data.name,
      parsed.data.description,
      parsed.data.color,
      parsed.data.icon,
    ]
  );

  return NextResponse.json({ diary: mapDiaryRow(res.rows[0]) }, { status: 201 });
}
