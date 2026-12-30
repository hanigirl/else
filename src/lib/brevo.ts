/**
 * Brevo contact upsert for the fit-call form.
 *
 * Server-only — the API key is a full-access credential and must never reach
 * the browser. Anything importing this file has to stay on the server.
 */

import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

// List 21 in the UXtra account: "else-uiux-interested".
const BREVO_LIST_ID = Number(process.env.BREVO_LIST_ID ?? 21);
const API = "https://api.brevo.com/v3/contacts";

let cachedKey: string | null = null;

/**
 * BREVO_API_KEY is what production runs on. The `~/.brevo-key` fallback lets a
 * local checkout work without copying the credential into the repo — which
 * also means a missing production key only shows up when a real person submits.
 */
async function getKey(): Promise<string> {
  if (cachedKey) return cachedKey;
  const fromEnv = process.env.BREVO_API_KEY?.trim();
  if (fromEnv) return (cachedKey = fromEnv);

  const fromFile = (
    await fs.readFile(path.join(os.homedir(), ".brevo-key"), "utf8")
  ).trim();
  if (!fromFile) throw new Error("BREVO_API_KEY is not set and ~/.brevo-key is empty");
  return (cachedKey = fromFile);
}

/** One call to Brevo's contacts API. `path` goes after /v3/contacts. */
export async function brevoContacts(method: "GET" | "PUT", path: string, body?: unknown): Promise<unknown> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "api-key": await getKey(), accept: "application/json", "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

export type Lead = {
  name: string;
  phone: string;
  email: string;
  /** Where the person is today, in the words shown on the form. */
  stage: string;
  utm: { source?: string; medium?: string; campaign?: string };
};

/**
 * Brevo stores SMS numbers as E.164 and rejects the whole contact if the format
 * is off, so a local 05x number has to be rewritten. Anything we can't convert
 * confidently comes back null and is kept only as the plain PHONE attribute.
 */
function toE164(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return /^\+\d{8,15}$/.test(digits) ? digits : null;
  if (digits.startsWith("00")) return toE164(`+${digits.slice(2)}`);
  if (digits.startsWith("0")) return `+972${digits.slice(1)}`;
  if (digits.length >= 8 && digits.length <= 15) return `+972${digits}`;
  return null;
}

/** Brevo wants FIRSTNAME/LASTNAME; the form asks for one "שם מלא" field. */
function splitName(full: string): { first: string; last: string } {
  const parts = full.trim().split(/\s+/);
  return { first: parts[0] ?? "", last: parts.slice(1).join(" ") };
}

type Attributes = Record<string, string | boolean>;

async function upsert(email: string, attributes: Attributes, listId = BREVO_LIST_ID) {
  const key = await getKey();

  const res = await fetch(API, {
    method: "POST",
    headers: {
      "api-key": key,
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      email,
      attributes,
      listIds: [listId],
      // Someone who already exists in the account (a d2c lead, say) is updated
      // and added to this list instead of 400-ing as a duplicate.
      updateEnabled: true,
    }),
  });

  // 201 created, 204 updated. Everything else carries a Brevo error body.
  if (res.status === 201 || res.status === 204) return;
  const body = await res.text();
  throw new Error(`Brevo ${res.status}: ${body}`);
}

export async function addLeadToList(lead: Lead) {
  const { first, last } = splitName(lead.name);

  const attributes: Attributes = {
    FULL_NAME: lead.name,
    FIRSTNAME: first,
    LASTNAME: last,
    PHONE: lead.phone,
    PRIVACY: true,
    ELSE_STAGE: lead.stage,
  };
  if (lead.utm.source) attributes.UTM_SOURCE = lead.utm.source;
  if (lead.utm.medium) attributes.UTM_MEDIUM = lead.utm.medium;
  if (lead.utm.campaign) attributes.UTM_CAMPAIGN = lead.utm.campaign;

  const sms = toE164(lead.phone);
  try {
    await upsert(lead.email, sms ? { ...attributes, SMS: sms } : attributes);
  } catch (err) {
    // A number Brevo won't accept as an SMS destination must not cost us the
    // lead — save the contact without it and keep the raw number in PHONE.
    const message = err instanceof Error ? err.message : String(err);
    if (!sms || !message.startsWith("Brevo 400")) throw err;
    console.warn("[brevo] saving without SMS:", message);
    await upsert(lead.email, attributes);
  }
}

// List 5 in the UXtra account: "רשימה ראשית" — the main newsletter list.
const NEWSLETTER_LIST_ID = Number(process.env.BREVO_NEWSLETTER_LIST_ID ?? 5);

export type Subscriber = {
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  utm?: { source?: string; medium?: string; campaign?: string };
};

/** A newsletter signup from the home page (wearels.co.il) → the main list. */
export async function addSubscriberToNewsletter(sub: Subscriber) {
  const fullName = [sub.firstName, sub.lastName].filter(Boolean).join(" ").trim();

  const attributes: Attributes = {
    FIRSTNAME: sub.firstName,
    PRIVACY: true,
  };
  if (sub.lastName) attributes.LASTNAME = sub.lastName;
  if (fullName) attributes.FULL_NAME = fullName;
  if (sub.phone) attributes.PHONE = sub.phone;
  if (sub.utm?.source) attributes.UTM_SOURCE = sub.utm.source;
  if (sub.utm?.medium) attributes.UTM_MEDIUM = sub.utm.medium;
  if (sub.utm?.campaign) attributes.UTM_CAMPAIGN = sub.utm.campaign;

  const sms = sub.phone ? toE164(sub.phone) : null;
  try {
    await upsert(sub.email, sms ? { ...attributes, SMS: sms } : attributes, NEWSLETTER_LIST_ID);
  } catch (err) {
    // same rule as the lead form: a number Brevo won't take as SMS must not cost
    // us the subscriber — save them with the raw PHONE attribute only.
    const message = err instanceof Error ? err.message : String(err);
    if (!sms || !message.startsWith("Brevo 400")) throw err;
    console.warn("[brevo] saving subscriber without SMS:", message);
    await upsert(sub.email, attributes, NEWSLETTER_LIST_ID);
  }
}

/**
 * The confirmation email every form sender gets — sent from here, not from a
 * Brevo automation on the list, because the list also holds people who never
 * filled in this form. Hani designs the email as a Brevo template; null = not
 * ready yet, nothing is sent.
 *
 * Variables the template can use: {{ params.FIRSTNAME }}, {{ params.FULL_NAME }},
 * {{ params.STAGE }}, {{ params.BOOKING_URL }}
 */
// Template 82 "else-uiux · תזכורת לקביעת שיחה" — source: emails/confirmation.html (Figma 65:1309)
const CONFIRM_TEMPLATE_ID: number | null = Number(process.env.BREVO_CONFIRM_TEMPLATE_ID) || 82;

const CONFIRM_DELAY_HOURS = 3;

export async function sendConfirmation(lead: Lead, bookingUrl: string) {
  if (!CONFIRM_TEMPLATE_ID) return;
  const key = await getKey();
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      templateId: CONFIRM_TEMPLATE_ID,
      // a reminder for whoever didn't book from the thank-you screen, so it waits a few hours
      scheduledAt: new Date(Date.now() + CONFIRM_DELAY_HOURS * 3600_000).toISOString(),
      to: [{ email: lead.email, name: lead.name }],
      params: {
        FIRSTNAME: splitName(lead.name).first,
        FULL_NAME: lead.name,
        STAGE: lead.stage,
        BOOKING_URL: bookingUrl,
      },
    }),
  });
  if (!res.ok) throw new Error(`Brevo email ${res.status}: ${await res.text()}`);
}

// List 34 in the UXtra account: "else-uiux-purchased-#2" (cohort 2, since 23.11.2026).
// Cohort 1 buyers are in list 22 "else-uiux-purchased".
const PURCHASED_LIST_ID = Number(process.env.BREVO_PURCHASED_LIST_ID ?? 34);

export type Buyer = { email: string; name?: string; phone?: string };

/** Someone who paid through the Grow payment link. */
export async function addBuyerToList(buyer: Buyer) {
  const attributes: Attributes = {};
  if (buyer.name) {
    const { first, last } = splitName(buyer.name);
    Object.assign(attributes, { FULL_NAME: buyer.name, FIRSTNAME: first, LASTNAME: last });
  }
  if (buyer.phone) attributes.PHONE = buyer.phone;

  const sms = buyer.phone ? toE164(buyer.phone) : null;
  try {
    await upsert(buyer.email, sms ? { ...attributes, SMS: sms } : attributes, PURCHASED_LIST_ID);
  } catch (err) {
    // same fallback as the form: a bad SMS number must not cost us the buyer
    const message = err instanceof Error ? err.message : String(err);
    if (!sms || !message.startsWith("Brevo 400")) throw err;
    console.warn("[brevo] saving buyer without SMS:", message);
    await upsert(buyer.email, attributes, PURCHASED_LIST_ID);
  }
}

/** A buyer is no longer a lead: take them off list 21 so lead campaigns skip them. */
export async function removeBuyerFromInterested(email: string) {
  const key = await getKey();
  const res = await fetch(`${API}/${encodeURIComponent(email)}?identifierType=email_id`, {
    method: "PUT",
    headers: { "api-key": key, accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({ unlinkListIds: [BREVO_LIST_ID] }),
  });
  if (res.status === 204) return;
  throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

// Template 116 "else-uiux · ברוכים הבאים (רכישה) · מחזור 2" — copy of 84 (cohort 1) with the cohort-2 WhatsApp group.
// Source: emails/purchase.html (Figma 76:454).
// The WhatsApp group link lives in the template, so a new cohort's group is edited in Brevo.
const PURCHASE_TEMPLATE_ID = Number(process.env.BREVO_PURCHASE_TEMPLATE_ID) || 116;

/** The welcome email every buyer gets, right away. */
export async function sendPurchaseWelcome(buyer: Buyer) {
  const key = await getKey();
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      templateId: PURCHASE_TEMPLATE_ID,
      to: [buyer.name ? { email: buyer.email, name: buyer.name } : { email: buyer.email }],
      params: { FIRSTNAME: buyer.name ? splitName(buyer.name).first : "" },
    }),
  });
  if (!res.ok) throw new Error(`Brevo email ${res.status}: ${await res.text()}`);
}
