import type { NextRequest } from "next/server";

const hits = new Map<string, number[]>();

/**
 * True once `key` has been used `max` times within `minutes`. It lives in this
 * server's memory, so it slows abuse down but is not shared between servers.
 */
export function tooMany(key: string, max: number, minutes: number): boolean {
  const now = Date.now();
  const since = now - minutes * 60_000;
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times[times.length - 1] < now - 3_600_000) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => t > since);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export function clientIp(req: NextRequest | Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
