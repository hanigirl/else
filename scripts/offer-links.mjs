/**
 * Personal offer links in Brevo (see src/lib/offer.ts).
 *
 *   node scripts/offer-links.mjs                      what would change, nothing is written
 *   node scripts/offer-links.mjs --write              create the fields, give everyone on list 21 a link
 *   node scripts/offer-links.mjs --write --email a@b  the same for one contact, and print their link
 *
 * Contacts who already have a code keep it. New leads get theirs from the form (src/app/api/lead).
 */
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";

const args = process.argv.slice(2);
const write = args.includes("--write");
const email = args.includes("--email") ? args[args.indexOf("--email") + 1] : null;
if (args.includes("--email") && !email?.includes("@")) throw new Error("--email needs an address");
const LIST = Number(process.env.BREVO_LIST_ID ?? 21);
const FIELDS = ["ELSE_OFFER_CODE", "ELSE_OFFER_LINK", "ELSE_OFFER_OPENED"];
const URL_BASE = "https://www.weareelse.co.il/learnuiux/offer?c=";
const key = process.env.BREVO_API_KEY?.trim() || readFileSync(`${homedir()}/.brevo-key`, "utf8").trim();

async function brevo(method, path, body) {
  const res = await fetch(`https://api.brevo.com/v3/contacts${path}`, {
    method,
    headers: { "api-key": key, accept: "application/json", "content-type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status} on ${method} ${path.split("?")[0]}: ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Same alphabet and length as src/lib/offer.ts, which rejects anything else.
function newCode() {
  const abc = "23456789abcdefghjkmnpqrstuvwxyz";
  let code = "";
  while (code.length < 10) for (const b of randomBytes(16)) if (b < 248 && code.length < 10) code += abc[b % 31];
  return code;
}

const { attributes } = await brevo("GET", "/attributes");
const missing = FIELDS.filter((f) => !attributes.some((a) => a.name === f));
console.log(missing.length ? `fields to create: ${missing.join(", ")}` : "fields exist");
if (write) for (const f of missing) await brevo("POST", `/attributes/normal/${f}`, { type: "text" });

let contacts = [];
if (email) contacts = [await brevo("GET", `/${encodeURIComponent(email)}?identifierType=email_id`)];
else
  for (let offset = 0, page; !page || page.length === 500; offset += 500) {
    page = (await brevo("GET", `/lists/${LIST}/contacts?limit=500&offset=${offset}`)).contacts ?? [];
    contacts.push(...page);
  }

const todo = contacts.filter((c) => !c.attributes?.ELSE_OFFER_CODE);
console.log(`${contacts.length} contacts, ${todo.length} without a link`);
if (write)
  for (const c of todo) {
    const code = newCode();
    c.attributes = { ...c.attributes, ELSE_OFFER_CODE: code, ELSE_OFFER_LINK: URL_BASE + code };
    await brevo("PUT", `/${c.id}?identifierType=contact_id`, {
      attributes: { ELSE_OFFER_CODE: code, ELSE_OFFER_LINK: URL_BASE + code },
    });
  }
if (email) console.log(contacts[0].attributes?.ELSE_OFFER_LINK ?? "no link yet, run with --write");
else if (write) console.log("done");
