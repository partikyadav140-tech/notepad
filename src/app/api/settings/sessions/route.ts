import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { query } from "@/lib/db";

function parseDeviceLabel(ua: string | null): string {
  if (!ua) return "Unknown browser";
  const lower = ua.toLowerCase();
  let browser = "Browser";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("chrome/") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";

  let os = "";
  if (lower.includes("iphone")) os = "iPhone";
  else if (lower.includes("ipad")) os = "iPad";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os x") || lower.includes("macintosh")) os = "macOS";
  else if (lower.includes("linux")) os = "Linux";

  return os ? `${browser} on ${os}` : browser;
}

export async function GET() {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const res = await query<{
    id: string;
    user_agent: string | null;
    ip_address: string | null;
    last_used_at: string | Date;
    created_at: string | Date;
    expires_at: string | Date;
  }>(
    `SELECT id, user_agent, ip_address, last_used_at, created_at, expires_at
     FROM sessions
     WHERE user_id = $1 AND scope = 'user' AND expires_at > NOW()
     ORDER BY last_used_at DESC
     LIMIT 25`,
    [session.user.id]
  );

  return NextResponse.json({
    sessions: res.rows.map((r) => ({
      id: r.id,
      device: parseDeviceLabel(r.user_agent),
      ipAddress: r.ip_address ?? null,
      isCurrent: r.id === session.sessionId,
      lastUsedAt:
        r.last_used_at instanceof Date
          ? r.last_used_at.toISOString()
          : new Date(r.last_used_at).toISOString(),
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : new Date(r.created_at).toISOString(),
    })),
  });
}
