/**
 * Personal offer links: /learnuiux/offer?c=<code>.
 *
 * Every contact has their own random code in Brevo. The first time their link is opened,
 * the time is saved on the contact, and the offer runs 48 hours from then — on any device,
 * whenever the link was sent. To give someone a fresh 48 hours, clear ELSE_OFFER_OPENED
 * on their contact in Brevo.
 *
 * Server-only, like brevo.ts.
 */

import { randomBytes } from "node:crypto";
import { brevoContacts } from "@/lib/brevo";

const OFFER_HOURS = 48;
const OFFER_URL = "https://www.weareelse.co.il/learnuiux/offer";

/** The Grow coupon shown while the offer runs. It has to stay active in Grow. */
const OFFER_COUPON = process.env.OFFER_COUPON?.trim() || "timeToShine5";

/** No 0/o/1/l/i, so a code can be read out or typed. */
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const CODE = /^[2-9a-hjkmnp-z]{10}$/;

export const isOfferCode = (v: unknown): v is string => typeof v === "string" && CODE.test(v);

function newCode(): string {
  let code = "";
  while (code.length < 10) {
    // drop bytes past the last full round of the alphabet, so every letter is equally likely
    for (const b of randomBytes(16)) if (b < 248 && code.length < 10) code += ALPHABET[b % 31];
  }
  return code;
}

type Contact = { id: number; attributes?: Record<string, unknown> };

const openedAt = (c: Contact): number | null => {
  const t = Date.parse(String(c.attributes?.ELSE_OFFER_OPENED ?? ""));
  return Number.isNaN(t) ? null : t;
};

export type Offer = { status: "active"; remainingMs: number; coupon: string } | { status: "expired" };

/** Starts the 48 hours on the first call for a code; later calls get what is left. Null = no such code. */
export async function openOffer(code: string): Promise<Offer | null> {
  const filter = encodeURIComponent(`equals(ELSE_OFFER_CODE,"${code}")`);
  const found = (await brevoContacts("GET", `?limit=2&filter=${filter}`)) as { contacts?: Contact[] };
  // Checked here too: a filter Brevo ignored would hand back someone else's contact.
  const match = found.contacts?.find((c) => c.attributes?.ELSE_OFFER_CODE === code);
  if (!match) return null;

  let opened = openedAt(match);
  if (opened === null) {
    // The search can lag behind a write, so read the contact itself before starting the clock.
    opened = openedAt((await brevoContacts("GET", `/${match.id}?identifierType=contact_id`)) as Contact);
  }
  if (opened === null) {
    opened = Date.now();
    await brevoContacts("PUT", `/${match.id}?identifierType=contact_id`, {
      attributes: { ELSE_OFFER_OPENED: new Date(opened).toISOString() },
    });
  }

  const remainingMs = opened + OFFER_HOURS * 3600_000 - Date.now();
  return remainingMs > 0 ? { status: "active", remainingMs, coupon: OFFER_COUPON } : { status: "expired" };
}

/** Gives a contact a code and link, unless they already have one. */
export async function ensureOfferLink(email: string) {
  const path = `/${encodeURIComponent(email)}?identifierType=email_id`;
  const contact = (await brevoContacts("GET", path)) as Contact;
  if (isOfferCode(contact.attributes?.ELSE_OFFER_CODE)) return;
  const code = newCode();
  await brevoContacts("PUT", path, {
    attributes: { ELSE_OFFER_CODE: code, ELSE_OFFER_LINK: `${OFFER_URL}?c=${code}` },
  });
}
