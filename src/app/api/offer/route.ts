import { isOfferCode, openOffer } from "@/lib/offer";

/**
 * Called by the offer page when a personal link is on screen. POST, because the first call
 * starts that person's 48 hours — link previews and mail scanners that only GET the page don't.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const code = body?.code;
  if (!isOfferCode(code)) return Response.json({ error: "invalid_code" }, { status: 400 });

  try {
    const offer = await openOffer(code);
    if (!offer) return Response.json({ error: "unknown_code" }, { status: 404 });
    return Response.json(offer, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("[offer] Brevo call failed:", err);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
