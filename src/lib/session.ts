import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "./db";
import type { PublicUser, ThemePreference, UserRole } from "./types";

export const USER_SESSION_COOKIE = "folio_session";
export const ADMIN_SESSION_COOKIE = "folio_admin_session";
export const THEME_COOKIE = "folio_theme";

function getSessionTtlDays(scope: "user" | "admin"): number {
  const raw =
    scope === "admin"
      ? process.env.ADMIN_SESSION_TTL_DAYS
      : process.env.SESSION_TTL_DAYS;
  const parsed = raw ? Number(raw) : NaN;
  if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 365) {
    return Math.floor(parsed);
  }
  return scope === "admin" ? 7 : 30;
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function isSecureCookieContext(req?: Request): boolean {
  if (process.env.FORCE_INSECURE_COOKIES === "true") return false;
  if (req) {
    const forwardedProto = req.headers.get("x-forwarded-proto");
    if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
    try {
      const url = new URL(req.url);
      if (url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) {
        return false;
      }
      return url.protocol === "https:";
    } catch {
      return process.env.NODE_ENV === "production";
    }
  }
  return process.env.NODE_ENV === "production";
}

interface SessionUserRow {
  session_id: string;
  expires_at: string | Date;
  last_used_at: string | Date;
  id: string;
  username: string;
  role: UserRole;
  is_suspended: boolean;
  theme: ThemePreference;
  last_login_at: string | Date | null;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface AuthSession {
  sessionId: string;
  user: PublicUser;
}

function toIso(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export async function createSession(params: {
  userId: string;
  scope: "user" | "admin";
  req?: Request;
}): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const ttlDays = getSessionTtlDays(params.scope);
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  let userAgent: string | null = null;
  let ipAddress: string | null = null;

  if (params.req) {
    userAgent = params.req.headers.get("user-agent")?.slice(0, 300) ?? null;
    ipAddress =
      params.req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()?.slice(0, 80) ??
      params.req.headers.get("x-real-ip")?.slice(0, 80) ??
      null;
  }

  await query(
    `INSERT INTO sessions (user_id, token_hash, scope, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [params.userId, tokenHash, params.scope, userAgent, ipAddress, expiresAt.toISOString()]
  );

  // Opportunistic cleanup of expired sessions (lightweight)
  query(`DELETE FROM sessions WHERE expires_at < NOW()`).catch(() => {});

  return { token, expiresAt };
}

export function attachSessionCookie(
  res: NextResponse,
  scope: "user" | "admin",
  token: string,
  expiresAt: Date,
  req?: Request
) {
  const name = scope === "admin" ? ADMIN_SESSION_COOKIE : USER_SESSION_COOKIE;
  res.cookies.set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieContext(req),
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: NextResponse, scope: "user" | "admin", req?: Request) {
  const name = scope === "admin" ? ADMIN_SESSION_COOKIE : USER_SESSION_COOKIE;
  res.cookies.set(name, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieContext(req),
    path: "/",
    maxAge: 0,
  });
}

export function attachThemeCookie(res: NextResponse, theme: ThemePreference, req?: Request) {
  res.cookies.set(THEME_COOKIE, theme, {
    httpOnly: false,
    sameSite: "lax",
    secure: isSecureCookieContext(req),
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

async function resolveSessionByToken(
  token: string | undefined,
  scope: "user" | "admin"
): Promise<AuthSession | null> {
  if (!token || token.length < 20) return null;
  const tokenHash = hashSessionToken(token);

  const res = await query<SessionUserRow>(
    `SELECT
       s.id AS session_id,
       s.expires_at,
       s.last_used_at,
       u.id,
       u.username,
       u.role,
       u.is_suspended,
       u.theme,
       u.last_login_at,
       u.created_at,
       u.updated_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
       AND s.scope = $2
       AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash, scope]
  );

  const row = res.rows[0];
  if (!row) return null;
  if (row.is_suspended) return null;
  if (scope === "admin" && row.role !== "admin") return null;

  // Sliding renewal: refresh last_used_at and extend expiry when more than half has elapsed
  const expiresAtMs = new Date(row.expires_at).getTime();
  const lastUsedMs = new Date(row.last_used_at).getTime();
  const nowMs = Date.now();
  const ttlMs = getSessionTtlDays(scope) * 24 * 60 * 60 * 1000;

  if (expiresAtMs - nowMs < ttlMs / 2) {
    const newExpires = new Date(nowMs + ttlMs);
    query(
      `UPDATE sessions SET last_used_at = NOW(), expires_at = $1 WHERE id = $2`,
      [newExpires.toISOString(), row.session_id]
    ).catch(() => {});
  } else if (nowMs - lastUsedMs > 5 * 60 * 1000) {
    query(`UPDATE sessions SET last_used_at = NOW() WHERE id = $1`, [row.session_id]).catch(() => {});
  }

  return {
    sessionId: row.session_id,
    user: {
      id: row.id,
      username: row.username,
      role: row.role,
      theme: row.theme,
      isSuspended: row.is_suspended,
      lastLoginAt: toIso(row.last_login_at),
      createdAt: toIso(row.created_at) ?? new Date().toISOString(),
      updatedAt: toIso(row.updated_at) ?? new Date().toISOString(),
    },
  };
}

export async function getUserSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_SESSION_COOKIE)?.value;
  return resolveSessionByToken(token, "user");
}

export async function getAdminSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return resolveSessionByToken(token, "admin");
}

export async function revokeSessionByCookie(scope: "user" | "admin"): Promise<void> {
  const cookieStore = await cookies();
  const name = scope === "admin" ? ADMIN_SESSION_COOKIE : USER_SESSION_COOKIE;
  const token = cookieStore.get(name)?.value;
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  await query(`DELETE FROM sessions WHERE token_hash = $1 AND scope = $2`, [tokenHash, scope]);
}

export async function revokeAllUserSessions(
  userId: string,
  exceptSessionId?: string
): Promise<void> {
  if (exceptSessionId) {
    await query(`DELETE FROM sessions WHERE user_id = $1 AND id <> $2`, [
      userId,
      exceptSessionId,
    ]);
  } else {
    await query(`DELETE FROM sessions WHERE user_id = $1`, [userId]);
  }
}

export async function getRequestTheme(): Promise<ThemePreference> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(THEME_COOKIE)?.value;
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  return "system";
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim()?.slice(0, 80) ??
    h.get("x-real-ip")?.slice(0, 80) ??
    "local"
  );
}
