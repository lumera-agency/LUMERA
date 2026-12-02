import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { PRICING, money } from "@/components/sections/pricing/configurator/engine.js";
import { PRODUCTS } from "@/components/sections/ai-page/prices";
import { minSitePrice, onSale, promoPrice } from "@/components/sale/promo.js";
import type { Sale } from "@/components/sale/SalePrice";
import { CONTACTS, phoneText, telHref, telegramHref, viberHref } from "@/config/contacts";
import { SITE_NAV } from "./nav";

/** A section of a service's page, listed in its card in the header's panel as plain text (the owner, 5 Nov 2026: the
 *  card is one link to the page, its sections are not links); its anchor there (or another page), a price or a tag. */
export type SiteNavSub = { text: string; href: string; price?: string; tag?: string; sale?: Sale };
/** One service in the header's panel and the phone menu: its page, picture, «від» price, sections. */
export type SiteNavService = {
  n: string;
  name: string;
  short: string;
  desc: string;
  price: string | null;
  sale?: Sale;
  /** the page's path without the language (to mark the current page) */
  path: string;
  href: string;
  img: string;
  subs: SiteNavSub[];
};
/** A client's case: the chip, who it is for, the figure with its key and the honest sentence beside it. */
export type SiteNavCase = { n: string; chip: string; name: string; who: string; v: string; k: string; honest: string; service: string; href: string };
export type SiteNavData = {
  /** the main page in this language: «/» or «/ru» */
  home: string;
  about: string | null;
  /** «Контакти»: the contacts page (the owner, 15 Nov 2026: in the main page's header) */
  kontakty: string;
  /** the main page's «Як працюємо» and «Ціни», from any page */
  approach: string;
  pricing: string;
  services: SiteNavService[];
  cases: SiteNavCase[];
  /** the AI assistant: a client's case too (the owner, 28 Oct), its own page, no figure yet */
  assistant: { chip: string; name: string; href: string };
  /** the phones (to call), the messengers and the mail (config/contacts) */
  contacts: {
    phones: { text: string; href: string }[];
    telegram: string;
    viber: string;
    /** what the header's Telegram and Viber panels show and copy: the username, else the number the chat opens with */
    telegramText: string;
    viberText: string;
    email: { text: string; href: string };
  };
  labels: {
    services: string;
    cases: string;
    pricing: string;
    about: string;
    kontakty: string;
    what: string;
    casesMore: string;
    calc: string;
    more: string;
    page: string;
    how: string;
    contacts: string;
    phones: string;
    telegram: string;
    viber: string;
    call: string;
    close: string;
    /** the window a number opens on a computer (layout/call/CallPanel, the owner, 30 Nov 2026) */
    panel: Record<"k" | "copy" | "copied" | "backK" | "backSend" | "backNote" | "backDone" | "backErr" | "backBad" | "direct", string>;
    /** the header's panels' QR codes, what to do with them (layout/site-nav/Contacts, 30 Nov 2026) */
    qr: Record<"write" | "call", string>;
  };
};

type Group = Record<string, { price: number }>;
/** The cheapest paid option of a configurator group: the «від» price. */
const minPaid = (group: Group) => Math.min(...Object.values(group).map((o) => o.price).filter((p) => p > 0));
const bold = (html: string) => /<b>(.*?)<\/b>/.exec(html)?.[1] ?? "";
const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0].replace(/\.$/, "");
/** «Сервіс кондиціонерів · Київ і Дніпро» → «Київ і Дніпро»: the title names the business already */
const place = (who: string) => who.split(" · ")[1] ?? who;

/**
 * The header's and the phone menu's data, built on the server: the main page's words (what, nav, start), the cases'
 * from their own pages (ads, case, asst; those messages never reach the browser) and the prices from the configurator's
 * engine and the AI page's list, so no number is written twice.
 */
export async function getSiteNav(locale: string): Promise<SiteNavData> {
  const t = await getTranslations({ locale });
  const href = (path: string) => getPathname({ href: path, locale });
  const from = (n: number) => `${t("start.from")} ${money(n)}`;
  const home = href("/");
  const service = (n: number, path: string, price: number | null): SiteNavService => ({
    n: String(n),
    name: t(`what.${n}.name`),
    short: t(`nav.svc.${n}`),
    desc: t(`what.${n}.desc`),
    price: price === null ? null : from(price),
    path,
    href: href(path),
    img: `/img/what/what-${n}-${locale}.webp`,
    subs: [],
  });
  const ads = href("/reklama-i-analityka");
  const adsCase = (n: number, id: "ac" | "pest" | "volter"): SiteNavCase => ({
    n: String(n),
    chip: t(`ads.case.${id}.chip`),
    // the owner, 29 Oct: what we did and for whom («Ведення Google Ads: дезінсекція»), not the niche's one word
    name: t(`nav.caseTitle.${id}`),
    who: place(t(`ads.case.${id}.who`)),
    v: t(`ads.case.${id}.tab.v`),
    k: t(`ads.case.${id}.tab.k`),
    honest: bold(t.raw(`ads.case.${id}.honest`) as string),
    service: t("services.service.meta.span.2"),
    // the case's own tab on the ads page (its runtime opens it from the address)
    href: `${ads}#case-${id}`,
  });
  // «Пошук замовлень: <hl>15 хвилин</hl> замість години щоранку»: the name, the figure and its key
  const title = t.raw("case.hero.title") as string;
  const [, caseName = "", caseV = "", caseK = ""] = /^(.*?):\s*<hl>(.*?)<\/hl>\s*(.*)$/.exec(title) ?? [];

  // the services' sections in their cards: each page's own blocks, in its own words (its nav), the formats with the
  // engine's prices, the cases where they are
  const at = (path: string, hash: string) => `${href(path)}${hash}`;
  const SITES = "/dyzain-i-saity";
  const AI = "/ai-avtomatyzatsiia";
  const ADS = "/reklama-i-analityka";
  // each format opens as itself: its tab on «Дизайн і сайти» (the page's runtime picks it from the address); «Шаблон»
  // first, as on the page (1 Dec 2026), and out of the sale (2 Dec 2026): its own price, never struck
  const formats = (
    [
      ["tpl", "template"],
      ["landing", "landing"],
      ["plus", "landingPlus"],
      ["corp", "corporate"],
      ["shop", "ecommerce"],
    ] as const
  ).map(([k, f]) => ({ text: t(`sites.f.${k}.t`), href: at(SITES, `#fmt-tab-${f}`), price: money(PRICING.formats[f].price), sale: onSale(f) ? { was: money(PRICING.formats[f].price), now: money(promoPrice(PRICING.formats[f].price)) } : undefined }));
  const subs: SiteNavSub[][] = [
    [
      ...formats,
      { text: t("sites.nav.design"), href: at(SITES, "#kalkuliator") },
      // (the questions before «Як працюємо», as on the page since 1 Dec 2026)
      { text: t("sites.x.nav.faq"), href: at(SITES, "#faq") },
      { text: t("sites.nav.how"), href: at(SITES, "#how") },
    ],
    [
      { text: caseName, href: href("/keisy/poshuk-zamovlen"), tag: t("ai.nav.case") },
      { text: t("ai.nav.services"), href: at(AI, "#niches") },
      { text: t("ai.nav.how"), href: at(AI, "#how") },
      { text: t("ai.nav.offer"), href: at(AI, "#offer") },
      { text: t("ai.nav.calc"), href: at(AI, "#calc") },
      { text: t("asst.crumb"), href: href("/keisy/ai-asystent"), tag: t("ai.nav.case") },
      { text: t("aiCommon.nav.faq"), href: at(AI, "#faq") },
    ],
    [
      { text: t("nav.casesMore"), href: at(ADS, "#case"), tag: t("ads.nav.case") },
      { text: t("services.service.meta.span.2"), href: at(ADS, "#kanaly") },
      { text: t("ads.nav.analytics"), href: at(ADS, "#analytics") },
      { text: t("ads.nav.price"), href: at(ADS, "#price") },
      { text: t("ads.nav.how"), href: at(ADS, "#how") },
      { text: t("ads.nav.faq"), href: at(ADS, "#faq") },
    ],
  ];
  // the sites' «від» in the sale: struck only when the sale makes it lower; the template ($200, out of the sale) stays
  // under every sale price, so the card says «від $200» either way
  const sitesFull = minPaid(PRICING.formats);
  const sitesSale = minSitePrice();
  const sitesOnSale = sitesSale < sitesFull ? { from: t("start.from"), was: money(sitesFull), now: money(sitesSale) } : undefined;
  // no SaaS: the studio does not make them (the owner, 4 and 12 Nov; what.3 and its picture are gone); the rest
  // numbered 1, 2, 3 as they stand
  const services = [
    service(1, SITES, minPaid(PRICING.formats)),
    // the owner, 28 Oct: automation from the AI page's cheapest product (the assistant), ads from the Google Ads setup
    service(2, AI, Math.min(...Object.values(PRODUCTS).flatMap((p) => (p.price ? [p.price] : [])))),
    service(4, ADS, minPaid(Object.fromEntries(Object.entries(PRICING.growth).filter(([, o]) => "ads" in o && o.ads)))),
  ].map((sv, i) => ({ ...sv, n: String(i + 1), subs: subs[i], sale: i === 0 ? sitesOnSale : undefined }));

  return {
    home,
    approach: `${home}#approach`,
    pricing: `${home}#pricing`,
    about: SITE_NAV.about ? href("/pro-nas") : null,
    kontakty: href("/kontakty"),
    services,
    cases: [
      adsCase(1, "ac"),
      adsCase(2, "pest"),
      adsCase(3, "volter"),
      {
        n: "4",
        chip: t("ads.case.ac.chip"),
        name: t("nav.caseTitle.poshuk"),
        who: firstSentence(t("case.hero.lead")),
        v: caseV,
        k: caseK,
        honest: "",
        service: t("services.service.meta.span.3"),
        href: href("/keisy/poshuk-zamovlen"),
      },
    ],
    contacts: {
      phones: CONTACTS.phones.map((n) => ({ text: phoneText(n), href: telHref(n) })),
      telegram: telegramHref(),
      viber: viberHref(),
      telegramText: CONTACTS.telegram ? `@${CONTACTS.telegram}` : phoneText(CONTACTS.phones[0]),
      viberText: phoneText(CONTACTS.viber ?? CONTACTS.phones[0]),
      email: { text: CONTACTS.email, href: `mailto:${CONTACTS.email}` },
    },
    assistant: { chip: t("ai.nav.case"), name: t("nav.caseTitle.asst"), href: href("/keisy/ai-asystent") },
    labels: {
      services: t("nav.services"),
      cases: t("nav.cases"),
      pricing: t("nav.pricing"),
      about: t("nav.about"),
      kontakty: t("nav.kontakty"),
      what: t("what.meta"),
      casesMore: t("nav.casesMore"),
      calc: t("nav.calc"),
      more: t("what.more"),
      page: t("nav.page"),
      how: t("nav.how"),
      contacts: t("nav.contacts.label"),
      phones: t("nav.contacts.phones"),
      telegram: t("nav.contacts.telegram"),
      viber: t("nav.contacts.viber"),
      call: t("nav.contacts.call"),
      close: t("nav.closeShort"),
      panel: {
        k: t("nav.contacts.panel.k"),
        copy: t("nav.contacts.panel.copy"),
        copied: t("nav.contacts.panel.copied"),
        backK: t("nav.contacts.panel.backK"),
        backSend: t("nav.contacts.panel.backSend"),
        backNote: t("nav.contacts.panel.backNote"),
        backDone: t("nav.contacts.panel.backDone"),
        backErr: t("nav.contacts.panel.backErr"),
        backBad: t("nav.contacts.panel.backBad"),
        direct: t("nav.contacts.panel.direct"),
      },
      qr: { write: t("nav.contacts.qr.write"), call: t("nav.contacts.qr.call") },
    },
  };
}
