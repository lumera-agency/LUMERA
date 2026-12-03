/**
 * POST /api/lead — the contact form's request (8 · Заявка, lead-form.js) → the studio. Also the sites page's
 * calculator (form: "calculator", the owner, 26 Nov 2026): one field, a phone or a Telegram name, and the sum counted;
 * it comes without a name, and the message says where it came from. And the call window a number opens on a computer
 * (form: "callback", the owner, 30 Nov 2026: layout/call/CallPanel): the visitor's phone only, to call back. And
 * the sites page's first screen (form: "hero", the owner, 30 Nov 2026): «Отримати ціну й терміни», one field. And
 * the sites page's «Лендінг Старт» format (the owner's spec, 1 Dec 2026, «Шаблон» until 3 Dec): «Хочу Лендінг Старт» (form:
 * "template") and the table «Лендінг Старт чи свій дизайн» (form: "compare"), one field each, the format in `package`
 * (template / landing).
 *
 * Where it goes is set in the host's environment, never in the code:
 *   LEAD_WEBHOOK_URL                       any webhook (n8n, Make, a CRM) that takes the JSON as is; or
 *   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID  a Telegram bot that writes the request to a chat.
 * With neither set it answers 503, and the form tells the visitor the failure is on our side.
 * `fax` is a field people never see: a bot that fills it is thanked and ignored.
 *
 * Only the site's own forms get through (the 13 Nov 2026 audit). They send JSON from the same origin: another site
 * cannot make its visitors' browsers post here (JSON needs a CORS preflight this route never grants, and the browser
 * names a cross-site request). In Telegram what a visitor typed arrives as code, so a link in it cannot be tapped; only
 * a contact that looks like a phone, a mail or an @username stays live, to answer. A flood from one address is the
 * host's to stop: a Vercel Firewall rate limit on this path.
 */
import { brandName, siteUrl } from "@/config/site";

// bytes: room for the longest brief the fields keep (each is cut below), so a long comment is cut, never refused
const MAX_BODY = 64 * 1024;

/** the first n UTF-16 units, never half an emoji (Telegram refuses a lone surrogate, and the lead with it) */
function cut(text: string, n: number) {
  const part = text.slice(0, n);
  const last = part.charCodeAt(part.length - 1);
  return last >= 0xd800 && last <= 0xdbff ? part.slice(0, -1) : part;
}
/** Characters no one types but that change how the lead reads in the chat (the owner, 13 Nov 2026): the controls (line
 *  breaks and tabs kept), the marks that turn text right to left or isolate it, zero-width spaces and joiners between
 *  words, the soft hyphen and the byte order mark. The joiner inside emoji (U+200D) and the emoji style mark stay */
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F­᠎​‌‎‏‪-‮⁠-⁤⁦-⁩﻿]/g;
const str = (v: unknown, n: number) => (typeof v === "string" ? cut(v.replace(INVISIBLE, "").trim(), n) : "");
/** one line: a line break in a name or a contact cannot fake the message's next field */
const line = (v: unknown, n: number) => str(v, n).replace(/[\r\n\u2028\u2029]+/g, " ");

type Lead = ReturnType<typeof clean>;
/** the forms that send here; anything else counts as the request form («contact») */
const FORMS = new Set(["calculator", "callback", "hero", "template", "compare", "how"] as const);
type Form = "contact" | (typeof FORMS extends Set<infer F> ? F : never);
/** where a request came from, as the chat reads it (the first screen's asks for examples and a price for the niche
 *  since 1 Dec 2026: the answer it waits for) */
const FORM_LABEL: Record<Form, string> = {
  contact: "",
  calculator: "калькулятор",
  callback: "«Перезвоните мне» (нажали номер на компьютере)",
  hero: "«Примеры и цена под вашу нишу» (первый экран «Дизайн и сайты»): ждёт примеры и цену в Telegram",
  template: "«Хочу Лендинг Старт» (формат «Лендинг Старт», «Дизайн и сайты»)",
  compare: "таблица «Лендинг Старт или свой дизайн» («Дизайн и сайты»)",
  how: "поле под «Как работаем» («Дизайн и сайты»)",
};
/** a format form's package as a word: the page sends template / landing (the owner's spec), the chat reads the name */
const FORMAT_NAME: Record<string, string> = { template: "Лендинг Старт", landing: "Лендинг · свой дизайн" };
function clean(body: Record<string, unknown>) {
  return {
    name: line(body.name, 120),
    contact: line(body.contact, 160),
    task: line(body.task, 80),
    package: line(body.package, 240),
    details: str(body.details, 1500),
    site: line(body.site, 240),
    /** a site the visitor likes (the form's fold, the owner, 30 Nov 2026) */
    ref: line(body.ref, 240),
    note: str(body.note, 2000),
    lang: body.lang === "ru" ? "ru" : "uk",
    /** which form: the page's request form, the calculator's one field (sites page), the call window's (a computer) or
     *  the sites page's first screen */
    form: (FORMS as Set<string>).has(body.form as string) ? (body.form as Form) : "contact",
    page: str(body.page, 300),
    sentAt: str(body.sentAt, 40),
  };
}

/** «Страница: …» for a lead sent from anywhere but the main page (/ or /ru). */
function pageLine(page: string) {
  let path = "";
  try {
    const url = new URL(page, siteUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    path = url.pathname;
  } catch {
    return "";
  }
  // only a path the site could have (lowercase letters, digits, dashes, slashes): nothing typed reaches the plain text
  if (!/^\/[a-z0-9/-]{0,80}$/.test(path)) return "";
  return /^\/(ru\/?)?$/.test(path) ? "" : `Страница: ${path}`;
}

/** A contact the studio answers with one tap: a phone (digits, plain spaces, brackets, dashes), a plain mail address or
 *  a Telegram @username. Anything else, a link dressed as a mail included, arrives as code. */
const LIVE_CONTACT = /^(\+?[0-9 ()-]{7,20}|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,24}|@?[A-Za-z][A-Za-z0-9_]{4,31})$/;

/** Telegram refuses a message over 4096 characters: a long request is cut, never lost. */
const TELEGRAM_MAX = 4096;

/** The message and its entities (UTF-16 offsets, as JavaScript counts): our labels as plain text, what the visitor
 *  typed as code. */
function telegramMessage(lead: Lead) {
  const fields: [label: string, value: string, code: boolean][] = [
    ["Имя: ", lead.name, true],
    ["Контакт: ", lead.contact, !LIVE_CONTACT.test(lead.contact)],
    ["Форма: ", FORM_LABEL[lead.form], false],
    ["Задача: ", lead.task, true],
    // (a format form names its format; the calculator and the request form say what was chosen there)
    ...(lead.form === "template" || lead.form === "compare"
      ? ([["Формат: ", FORMAT_NAME[lead.package] ?? lead.package, !(lead.package in FORMAT_NAME)]] as [string, string, boolean][])
      : ([["Выбрано в калькуляторе: ", lead.package, true]] as [string, string, boolean][])),
    ["Состав:\n", lead.details, true],
    ["Сайт: ", lead.site, true],
    ["Нравится сайт: ", lead.ref, true],
    ["Комментарий: ", lead.note, true],
  ];
  let text = `Новая заявка с сайта ${brandName}`;
  const entities: { type: "code"; offset: number; length: number }[] = [];
  for (const [label, value, code] of fields) {
    if (!value) continue;
    text += `\n${label}`;
    if (code) entities.push({ type: "code", offset: text.length, length: value.length });
    text += value;
  }
  text += `\n${[pageLine(lead.page), `Язык страницы: ${lead.lang.toUpperCase()}`].filter(Boolean).join("\n")}`;
  if (text.length <= TELEGRAM_MAX) return { text, entities };
  const kept = cut(text, TELEGRAM_MAX - 1);
  const end = kept.length;
  return {
    text: `${kept}…`,
    entities: entities.filter((e) => e.offset < end).map((e) => ({ ...e, length: Math.min(e.length, end - e.offset) })),
  };
}

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });

/** The site's own forms only: JSON, from this very origin (the browser's Sec-Fetch-Site and Origin say so). */
function fromOwnPage(request: Request) {
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return 415;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return 403;
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    try {
      if (new URL(origin).host !== host) return 403;
    } catch {
      return 403; // «null» and other non-URLs
    }
  }
  return 0;
}

export async function POST(request: Request) {
  const refused = fromOwnPage(request);
  if (refused) return fail(refused, refused === 415 ? "unsupported" : "forbidden");
  // the size in bytes, before and after reading (a Cyrillic letter is two)
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return fail(413, "too large");
  const raw = await request.arrayBuffer();
  if (raw.byteLength > MAX_BODY) return fail(413, "too large");
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(raw) || "{}");
  } catch {
    return fail(400, "bad request");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "bad request");
  const fields = body as Record<string, unknown>;
  if (str(fields.fax, 200)) return Response.json({ ok: true }); // a bot: nothing is sent

  const lead = clean(fields);
  // the same minimum the forms check (the owner, 30 Nov 2026): a way to reach the person; the name is optional
  if (lead.contact.length < 3) return fail(422, "contact required");

  const { LEAD_WEBHOOK_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  if (!LEAD_WEBHOOK_URL && !(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID)) {
    console.error("[lead] no channel: set LEAD_WEBHOOK_URL or TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID");
    return fail(503, "no channel");
  }
  try {
    let r: Response;
    if (LEAD_WEBHOOK_URL) {
      r = await fetch(LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, receivedAt: new Date().toISOString() }),
      });
    } else {
      const send = () =>
        fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, ...telegramMessage(lead), link_preview_options: { is_disabled: true } }),
        });
      r = await send();
      // the chat's limit (about 20 messages a minute): wait as Telegram says, once, so a real lead is not lost
      if (r.status === 429) {
        const wait = Number((await r.json().catch(() => null))?.parameters?.retry_after ?? 0);
        if (wait > 0 && wait <= 5) {
          await new Promise((done) => setTimeout(done, wait * 1000));
          r = await send();
        }
      }
    }
    if (!r.ok) throw new Error(`channel answered ${r.status}`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[lead]", (error as Error).message);
    return fail(502, "not delivered");
  }
}
