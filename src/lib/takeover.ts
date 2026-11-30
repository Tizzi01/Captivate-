/* ============================================================================
 *  takeover.ts — lets Tizzi answer a visitor himself, from Discord.
 *
 *  While a chat is taken over, /api/chat stops asking Gemini and the visitor's
 *  messages only go to Discord. Tizzi answers with /reply, those answers wait
 *  here, and the visitor's chat picks them up through /api/chat/inbox.
 *
 *  The state lives in Upstash Redis (Vercel Marketplace, free tier) because
 *  the site runs as short-lived functions that share no memory. Talked to over
 *  its REST API, so there is no package to install. Server-only.
 *
 *  With no Redis configured every function here quietly does nothing, and the
 *  chat behaves exactly as it did before this file existed.
 * ========================================================================= */

/** A takeover with no activity for this long hands the chat back to Gemini by
 *  itself, so a forgotten /takeover never leaves a visitor talking to no one. */
const TAKEOVER_SECONDS = 30 * 60;

function config(): { url: string; token: string } | null {
  /* Vercel's Upstash integration names these KV_REST_API_*; a database made
   * on Upstash directly calls them UPSTASH_REDIS_REST_*. Either works. */
  const url =
    process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export function takeoverConfigured(): boolean {
  return config() !== null;
}

/** Runs Redis commands in one round trip. Null on any failure. */
async function redis(commands: (string | number)[][]): Promise<unknown[] | null> {
  const c = config();
  if (!c) return null;
  try {
    const response = await fetch(`${c.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${c.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const results = (await response.json()) as { result?: unknown }[];
    return results.map((r) => r.result);
  } catch {
    return null;
  }
}

const takeoverKey = (session: string) => `takeover:${session}`;
const inboxKey = (session: string) => `inbox:${session}`;

export async function isTakenOver(session: string): Promise<boolean> {
  const result = await redis([["GET", takeoverKey(session)]]);
  return result?.[0] === "1";
}

export async function setTakeover(session: string, on: boolean): Promise<boolean> {
  const result = await redis(
    on
      ? [["SET", takeoverKey(session), "1", "EX", TAKEOVER_SECONDS]]
      : [["DEL", takeoverKey(session)]],
  );
  return result !== null;
}

/** Queues a reply for the visitor and keeps the takeover alive. */
export async function queueReply(session: string, text: string): Promise<boolean> {
  const result = await redis([
    ["RPUSH", inboxKey(session), text],
    ["EXPIRE", inboxKey(session), TAKEOVER_SECONDS],
    ["SET", takeoverKey(session), "1", "EX", TAKEOVER_SECONDS],
  ]);
  return result !== null;
}

const timeoutKey = (ip: string) => `timeout:${ip}`;

/** Bars an IP from the chat for `seconds` (set from Discord with /timeout).
 *  0 lifts it early. */
export async function setChatTimeout(ip: string, seconds: number): Promise<boolean> {
  const result = await redis(
    seconds > 0
      ? [["SET", timeoutKey(ip), "1", "EX", Math.round(seconds)]]
      : [["DEL", timeoutKey(ip)]],
  );
  return result !== null;
}

/** Seconds left on an IP's timeout, 0 when it has none. */
export async function chatTimeoutLeft(ip: string): Promise<number> {
  const result = await redis([["TTL", timeoutKey(ip)]]);
  const ttl = Number(result?.[0]);
  return Number.isFinite(ttl) && ttl > 0 ? ttl : 0;
}

/** Hands over every queued reply, oldest first, and empties the queue. */
export async function takeReplies(
  session: string,
): Promise<{ takeover: boolean; messages: string[] }> {
  /* One command for the common case, nobody taken over, so an idle poll
   * costs a single unit of the free monthly allowance. Replies are only ever
   * queued alongside a takeover, so there is nothing to collect without one. */
  if (!(await isTakenOver(session))) return { takeover: false, messages: [] };

  const result = await redis([
    ["GET", takeoverKey(session)],
    ["LRANGE", inboxKey(session), 0, -1],
    ["DEL", inboxKey(session)],
  ]);
  if (!result) return { takeover: false, messages: [] };
  const messages = Array.isArray(result[1])
    ? result[1].filter((m): m is string => typeof m === "string")
    : [];
  return { takeover: result[0] === "1", messages };
}
