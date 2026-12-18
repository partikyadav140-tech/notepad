import { NextResponse } from "next/server";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __folioRateLimits: Map<string, RateLimitBucket> | undefined;
}

const buckets = globalThis.__folioRateLimits ?? new Map<string, RateLimitBucket>();
globalThis.__folioRateLimits = buckets;

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

export function getIpFromRequest(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()?.slice(0, 80) ??
    req.headers.get("x-real-ip")?.slice(0, 80) ??
    "local"
  );
}

/**
 * CSRF mitigation: verify Sec-Fetch-Site, Origin, and Referer on mutating requests.
 */
export function verifySameOrigin(req: Request): NextResponse | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return null;

  const fetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return NextResponse.json({ error: "Cross-site request rejected." }, { status: 403 });
  }

  const expectedHost = (
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host") ||
    ""
  ).toLowerCase();

  const appOrigin = process.env.APP_ORIGIN?.trim();
  let configuredHost = "";
  if (appOrigin) {
    try {
      configuredHost = new URL(appOrigin).host.toLowerCase();
    } catch {
      configuredHost = "";
    }
  }

  const isAllowedHost = (host: string) =>
    (Boolean(expectedHost) && host === expectedHost) ||
    (Boolean(configuredHost) && host === configuredHost);

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (!isAllowedHost(originHost)) {
        return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
      }
      return null;
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      if (!isAllowedHost(refererHost)) {
        return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid request referer." }, { status: 403 });
    }
  }

  return null;
}
