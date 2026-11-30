/* ============================================================================
 *  /api/discord — Discord slash commands for taking over the chatbot.
 *
 *    /takeover chat:<id>            Gemini goes quiet for that visitor
 *    /takeover chat:<id> mode:off   hand them back to Gemini
 *    /reply chat:<id> message:<text>  say something to them as the bot
 *    /timeout ip:<ip> seconds:<n>     bar an IP from the chat (0 lifts it)
 *
 *  <id> is the code in backticks at the start of each chat log line.
 *
 *  Discord calls this URL when a command is used (set as the "Interactions
 *  Endpoint URL" on the Discord application). Every call is signature-checked
 *  against DISCORD_PUBLIC_KEY, and only Tizzi's own Discord account may use
 *  the commands, so anyone else in the server who tries is refused.
 * ========================================================================= */

import { createPublicKey, verify } from "node:crypto";

import { DISCORD_URL } from "@/data/site";
import {
  queueReply,
  setChatTimeout,
  setTakeover,
  takeoverConfigured,
} from "@/lib/takeover";
import { cleanSessionId } from "@/lib/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Tizzi's Discord user id: DISCORD_OWNER_ID, or the one in his Discord link. */
const OWNER_ID =
  process.env.DISCORD_OWNER_ID ?? DISCORD_URL.split("/").pop() ?? "";

/** The fixed prefix that turns a raw 32-byte Ed25519 key into one Node reads. */
const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

/* The "Tizzi Chat" app's public key. Public by design, so it lives in the code;
 * DISCORD_PUBLIC_KEY overrides it if the app is ever replaced. */
const PUBLIC_KEY =
  "51289c03fa73bd66fd589e20241109d4bb6220ab922684e34fa5d3365ebcf2da";

function signatureValid(body: string, signature: string, timestamp: string): boolean {
  const hex = process.env.DISCORD_PUBLIC_KEY || PUBLIC_KEY;
  if (!hex || !signature || !timestamp) return false;
  try {
    const key = createPublicKey({
      key: Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(hex, "hex")]),
      format: "der",
      type: "spki",
    });
    return verify(
      null,
      Buffer.from(timestamp + body),
      key,
      Buffer.from(signature, "hex"),
    );
  } catch {
    return false;
  }
}

type Interaction = {
  type: number;
  data?: { name?: string; options?: { name: string; value: unknown }[] };
  member?: { user?: { id?: string } };
  user?: { id?: string };
};

/** A message in the channel, with mentions switched off. */
function say(content: string, onlyMe = false): Response {
  return Response.json({
    type: 4,
    data: {
      content,
      allowed_mentions: { parse: [] },
      ...(onlyMe ? { flags: 64 } : {}),
    },
  });
}

export async function POST(request: Request) {
  const body = await request.text();
  if (
    !signatureValid(
      body,
      request.headers.get("x-signature-ed25519") ?? "",
      request.headers.get("x-signature-timestamp") ?? "",
    )
  ) {
    return new Response("invalid request signature", { status: 401 });
  }

  const interaction = JSON.parse(body) as Interaction;

  // Discord checking the endpoint is alive.
  if (interaction.type === 1) return Response.json({ type: 1 });

  if (interaction.type !== 2) return say("not a command I know", true);

  const userId = interaction.member?.user?.id ?? interaction.user?.id;
  if (!userId || userId !== OWNER_ID) {
    return say("only Tizzi can use this", true);
  }
  if (!takeoverConfigured()) {
    return say("takeover isn't set up: the Redis database is missing", true);
  }

  const option = (name: string) =>
    interaction.data?.options?.find((o) => o.name === name)?.value;

  if (interaction.data?.name === "timeout") {
    const ip = String(option("ip") ?? "").trim();
    if (!/^[0-9a-fA-F:.]{3,45}$/.test(ip)) {
      return say("that's not an IP. copy it from a log line", true);
    }
    const seconds = Math.max(0, Math.min(Number(option("seconds") ?? 0), 31_536_000));
    const ok = await setChatTimeout(ip, seconds);
    if (!ok) return say("couldn't reach the database, try again", true);
    return say(
      seconds > 0
        ? `⏳ \`${ip}\` is timed out from the chat for ${seconds} seconds`
        : `✅ \`${ip}\` can chat again`,
    );
  }

  const chat = cleanSessionId(
    String(option("chat") ?? "").replace(/`/g, "").trim(),
  );
  if (chat === "anon") {
    return say("that's not a chat id. copy the code in backticks from a log line", true);
  }

  if (interaction.data?.name === "takeover") {
    const on = option("mode") !== "off";
    const ok = await setTakeover(chat, on);
    if (!ok) return say("couldn't reach the database, try again", true);
    return say(
      on
        ? `🎮 you're in control of \`${chat}\`. use /reply to answer them. hands back to the bot after 30 min quiet`
        : `🤖 \`${chat}\` is back on the bot`,
    );
  }

  if (interaction.data?.name === "reply") {
    const text = String(option("message") ?? "").trim().slice(0, 600);
    if (!text) return say("message is empty", true);
    const ok = await queueReply(chat, text);
    if (!ok) return say("couldn't reach the database, try again", true);
    return say(`\`${chat}\`\n**you:** ${text}`);
  }

  return say("not a command I know", true);
}
