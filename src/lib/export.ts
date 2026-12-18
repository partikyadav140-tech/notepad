/**
 * Lightweight HTML -> Markdown & plain-text export utilities.
 */
export function htmlToMarkdown(html: string): string {
  let md = html;
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner) => `# ${stripInline(inner)}\n\n`);
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `## ${stripInline(inner)}\n\n`);
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `### ${stripInline(inner)}\n\n`);
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) =>
    stripInline(inner)
      .split("\n")
      .map((l) => `> ${l}`)
      .join("\n") + "\n\n"
  );
  md = md.replace(/<hr\s*\/?>/gi, "\n---\n\n");

  // Task lists first (so generic <ul> conversion doesn't wipe out task items)
  md = md.replace(/<ul[^>]*data-type="taskList"[^>]*>([\s\S]*?)<\/ul>/gi, (_, body) => {
    return (
      body.replace(
        /<li[^>]*data-checked="(true|false)"[^>]*>([\s\S]*?)<\/li>/gi,
        (_m: string, checked: string, inner: string) => {
          const text = stripInline(inner).replace(/\s+/g, " ").trim();
          return `- [${checked === "true" ? "x" : " "}] ${text}\n`;
        }
      ) + "\n"
    );
  });

  // Fallback for standalone task items
  md = md.replace(
    /<li[^>]*data-checked="true"[^>]*>([\s\S]*?)<\/li>/gi,
    (_, inner) => `- [x] ${stripInline(inner).trim()}\n`
  );
  md = md.replace(
    /<li[^>]*data-checked="false"[^>]*>([\s\S]*?)<\/li>/gi,
    (_, inner) => `- [ ] ${stripInline(inner).trim()}\n`
  );

  // Ordered & unordered lists
  md = md.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, body) => {
    let i = 0;
    return body.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m: string, inner: string) => {
      i += 1;
      return `${i}. ${formatInline(inner).trim()}\n`;
    }) + "\n";
  });
  md = md.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, body) => {
    return body.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m: string, inner: string) => {
      return `- ${formatInline(inner).trim()}\n`;
    }) + "\n";
  });

  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => `${formatInline(inner)}\n\n`);
  md = md.replace(/<br\s*\/?>/gi, "\n");
  md = md.replace(/<[^>]+>/g, "");
  md = decodeEntities(md);
  return md.replace(/\n{3,}/g, "\n\n").trim();
}

function formatInline(html: string): string {
  let out = html;
  out = out.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)");
  out = out.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**");
  out = out.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, "*$2*");
  out = out.replace(/<(s|del|strike)[^>]*>([\s\S]*?)<\/\1>/gi, "~~$2~~");
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`");
  out = out.replace(/<[^>]+>/g, "");
  return decodeEntities(out);
}

function stripInline(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ""));
}

function decodeEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function slugifyFilename(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return clean || "untitled-note";
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
