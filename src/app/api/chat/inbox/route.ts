/* ============================================================================
 *  /api/chat/inbox — where a visitor's chat picks up Tizzi's own replies.
 *
 *  Polled by the chat every few seconds once someone has said something. Each
 *  call hands over whatever Tizzi has sent with /reply since the last one, and
 *  says whether the chat is still taken over. See src/lib/takeover.ts.
 * ========================================================================= */

import { takeReplies, takeoverConfigured } from "@/lib/takeover";
import { cleanSessionId } from "@/lib/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = cleanSessionId(
    new URL(request.url).searchParams.get("session"),
  );

  const body =
    session === "anon" || !takeoverConfigured()
      ? { takeover: false, messages: [] }
      : await takeReplies(session);

  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
