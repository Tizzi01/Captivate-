/* ============================================================================
 *  /api/location — receives a location a visitor chose to share.
 *
 *  Only ever called after they pressed "Share your location with Tizzi" under
 *  the chat AND allowed the browser's own permission prompt. Nothing here can
 *  read a location by itself; it only passes on what the browser handed over.
 *
 *  Posted to the same Discord channel as the chat, under the same chat id, so
 *  it lines up with that visitor's messages.
 * ========================================================================= */

import { logLocation } from "@/lib/discord";
import { cleanSessionId, clientIp, clientPlace } from "@/lib/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* One share per IP per minute is plenty, and stops the channel being flooded. */
const recent = new Map<string, number>();
const WINDOW_MS = 60_000;

const isNumberIn = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;

export async function POST(request: Request) {
  const ip = clientIp(request);
  const now = Date.now();
  if (now - (recent.get(ip) ?? 0) < WINDOW_MS) {
    return new Response("too soon", { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return new Response("bad request", { status: 400 });
  }

  const { sessionId, latitude, longitude, accuracy } = (payload ?? {}) as {
    sessionId?: unknown;
    latitude?: unknown;
    longitude?: unknown;
    accuracy?: unknown;
  };
  if (
    !isNumberIn(latitude, -90, 90) ||
    !isNumberIn(longitude, -180, 180) ||
    !isNumberIn(accuracy, 0, 1_000_000)
  ) {
    return new Response("bad request", { status: 400 });
  }

  recent.set(ip, now);
  if (recent.size > 5000) {
    for (const [key, time] of recent) {
      if (now - time >= WINDOW_MS) recent.delete(key);
    }
  }

  logLocation({
    sessionId: cleanSessionId(sessionId),
    ip,
    place: clientPlace(request),
    latitude,
    longitude,
    accuracy,
  });

  return new Response("ok");
}
