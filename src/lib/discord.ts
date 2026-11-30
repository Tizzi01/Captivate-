/* ============================================================================
 *  discord.ts — mirrors chatbot conversations into a Discord channel.
 *
 *  Server-only. The webhook URL lives in DISCORD_WEBHOOK_URL and never reaches
 *  the browser. Anyone holding that URL can post to the channel, so it is a
 *  secret like the API keys.
 *
 *  Every call is fire-and-forget and swallows its own errors: logging must
 *  never be able to break or slow down a reply to a visitor.
 * ========================================================================= */

/** Discord rejects messages over 2000 characters. */
const DISCORD_LIMIT = 2000;

function clip(text: string, max: number): string {
  const clean = text.trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * Post one exchange to the channel. `sessionId` is a short random id from the
 * visitor's browser so a back-and-forth reads as one thread rather than a pile
 * of unrelated lines. `ip` is the sender's address, shown so a troublemaker
 * can be added to BLOCKED_CHAT_IPS (see src/app/api/chat/route.ts).
 */
export function logConversation({
  userMessage,
  botReply,
  sessionId,
  ip,
  place,
}: {
  userMessage: string;
  botReply: string;
  sessionId: string;
  ip: string;
  /** Rough location from the IP, e.g. "Toronto, ON, CA". May be empty. */
  place: string;
}): void {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return;

  const body = [
    who(sessionId, ip, place),
    `**them:** ${clip(userMessage, 700)}`,
    `**bot:** ${clip(botReply, 900)}`,
  ].join("\n");

  post(webhook, body);
}

/** A visitor's message during a takeover: no bot reply, Tizzi answers. */
export function logHandoff({
  userMessage,
  sessionId,
  ip,
  place,
}: {
  userMessage: string;
  sessionId: string;
  ip: string;
  place: string;
}): void {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return;
  post(
    webhook,
    [
      who(sessionId, ip, place),
      `**them:** ${clip(userMessage, 700)}`,
      `🎮 *you're in control, answer with* \`/reply chat:${sessionId}\``,
    ].join("\n"),
  );
}

/** The "ip · place" tag that starts every log line, cleaned for Discord. */
function who(sessionId: string, ip: string, place: string): string {
  // Only the characters an IPv4 or IPv6 address can contain.
  const safeIp = ip.replace(/[^0-9a-fA-F:.]/g, "") || "unknown";
  // Letters, spaces and commas only, so a header cannot inject formatting.
  const safePlace = place.replace(/[^\p{L}\p{N} ,.-]/gu, "").slice(0, 80);
  return `\`${sessionId}\` · ip \`${safeIp}\`${safePlace ? ` · ${safePlace}` : ""}`;
}

/**
 * Post a location a visitor chose to share, under the same chat id as their
 * messages so it lines up with who said what. Only ever sent after they
 * pressed "Share your location with Tizzi" and allowed the browser's prompt.
 */
export function logLocation({
  sessionId,
  ip,
  place,
  latitude,
  longitude,
  accuracy,
}: {
  sessionId: string;
  ip: string;
  place: string;
  latitude: number;
  longitude: number;
  accuracy: number;
}): void {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return;

  const lat = latitude.toFixed(6);
  const lon = longitude.toFixed(6);
  const body = [
    who(sessionId, ip, place),
    `**shared location:** ${lat}, ${lon} (within ~${Math.round(accuracy)} m)`,
    `https://www.google.com/maps?q=${lat},${lon}`,
  ].join("\n");

  post(webhook, body);
}

function post(webhook: string, body: string): void {
  // Deliberately not awaited: the visitor's reply must not wait on Discord.
  void fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: clip(body, DISCORD_LIMIT),
      // Stop a visitor typing "@everyone" from pinging the server.
      allowed_mentions: { parse: [] },
    }),
  })
    .then(async (response) => {
      // fetch only rejects on network failure, so a deleted or mistyped
      // webhook would otherwise fail completely silently.
      if (!response.ok) {
        console.error(
          `[discord] webhook rejected (${response.status}):`,
          (await response.text()).slice(0, 200),
        );
      }
    })
    .catch((error) => {
      console.error("[discord] log failed:", error);
    });
}
