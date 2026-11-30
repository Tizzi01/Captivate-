/* ============================================================================
 *  visitor.ts — who sent a request, for the chat and location logs.
 *
 *  Server-only: reads request headers that Vercel sets.
 * ========================================================================= */

/** The visitor's IP, from the header Vercel sets in front of every request. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/* Rough place, from the geolocation Vercel attaches to every request based on
 * the IP. City level at best, often just the region or the ISP's city, so it
 * narrows a troll down rather than finding a person. Empty when running
 * locally. */
export function clientPlace(request: Request): string {
  const part = (name: string) => {
    const value = request.headers.get(name);
    if (!value) return "";
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };
  return [
    part("x-vercel-ip-city"),
    part("x-vercel-ip-country-region"),
    part("x-vercel-ip-country"),
  ]
    .filter(Boolean)
    .join(", ");
}

/** The short random id each chat tab makes for itself; anything else is
 *  logged as "anon". */
export function cleanSessionId(value: unknown): string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,16}$/.test(value)
    ? value
    : "anon";
}
