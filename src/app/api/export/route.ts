import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { getUserDiary, listUserDiaries, listUserNotes } from "@/lib/queries";
import { htmlToMarkdown, slugifyFilename } from "@/lib/export";
import { archiveExportToStorage } from "@/lib/storage";
import { uuidSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") === "md" ? "md" : "json";
  const diaryId = searchParams.get("diaryId") || undefined;

  if (diaryId && !uuidSchema.safeParse(diaryId).success) {
    return NextResponse.json({ error: "Invalid diaryId." }, { status: 400 });
  }

  let diaryLabel = "";
  let diaries = [];
  let notes = [];

  if (diaryId) {
    const diary = await getUserDiary(session.user.id, diaryId);
    if (!diary) {
      return NextResponse.json({ error: "Diary not found." }, { status: 404 });
    }
    diaryLabel = slugifyFilename(diary.name);
    diaries = [diary];
    notes = await listUserNotes(session.user.id, { scope: "all", diaryId, limit: 500 });
  } else {
    const [allDiaries, activeNotes, archivedNotes] = await Promise.all([
      listUserDiaries(session.user.id, { includeArchived: true }),
      listUserNotes(session.user.id, { scope: "all", limit: 500 }),
      listUserNotes(session.user.id, { scope: "archived", limit: 500 }),
    ]);
    diaries = allDiaries;
    notes = [...activeNotes, ...archivedNotes];
  }

  const baseName = diaryLabel
    ? `folio-diary-${diaryLabel}-${new Date().toISOString().slice(0, 10)}`
    : `folio-export-${new Date().toISOString().slice(0, 10)}`;

  if (format === "md") {
    const sections = [
      `# ${session.user.username} — Folio Export`,
      `Exported: ${new Date().toISOString()}`,
      `Diaries: ${diaries.length} · Notes: ${notes.length}`,
      "",
      "---",
      "",
      ...notes.map((n) => {
        const meta = [
          n.diaryName ? `Diary: ${n.diaryName}` : null,
          `Date: ${n.entryDate}`,
          n.tags.length ? `Tags: ${n.tags.join(", ")}` : null,
          n.isArchived ? "Status: Archived" : null,
        ]
          .filter(Boolean)
          .join(" | ");
        return [
          `## ${n.title || "Untitled"}`,
          meta ? `_${meta}_` : "",
          "",
          htmlToMarkdown(n.contentHtml),
          "",
          "---",
          "",
        ].join("\n");
      }),
    ];
    const content = sections.join("\n");
    const filename = `${baseName}.md`;

    archiveExportToStorage({
      userId: session.user.id,
      filename,
      content,
      contentType: "text/markdown",
      format: "md",
    }).catch(() => {});

    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  }

  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      username: session.user.username,
      diaries,
      notes,
    },
    null,
    2
  );
  const filename = `${baseName}.json`;

  archiveExportToStorage({
    userId: session.user.id,
    filename,
    content: payload,
    contentType: "application/json",
    format: "json",
  }).catch(() => {});

  return new NextResponse(payload, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
