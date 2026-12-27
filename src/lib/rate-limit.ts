import "server-only";
import { headers } from "next/headers";

/**
 * Fixed-window counter kept in memory. The site runs as one Node process, so
 * this is enough to stop password guessing and form floods; it resets on
 * restart and is not shared between instances.
 */
const windows = new Map<string, { count: number; until: number }>();
const MAX_KEYS = 10_000;

export function allow(key: string, limit: number, seconds: number): boolean {
  const now = Date.now();
  if (windows.size > MAX_KEYS) {
    for (const [k, w] of windows) if (w.until <= now) windows.delete(k);
    // Still full of live keys: drop the oldest instead of growing for ever.
    for (const k of windows.keys()) {
      if (windows.size <= MAX_KEYS) break;
      windows.delete(k);
    }
  }
  const current = windows.get(key);
  if (!current || current.until <= now) {
    windows.set(key, { count: 1, until: now + seconds * 1000 });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}

/** Null when no proxy header names the visitor — then nobody is limited by address. */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
}

export async function allowVisitor(action: string, limit: number, seconds: number) {
  const ip = await clientIp();
  return ip ? allow(`${action}:${ip}`, limit, seconds) : true;
}
