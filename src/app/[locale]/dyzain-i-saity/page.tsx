import { getTranslations, setRequestLocale } from "next-intl/server";
import { studioName } from "@/config/site";
import { PageShell } from "@/components/layout/page/PageShell";
import { aiHref } from "@/components/ai/links";
import { aiMetadata } from "@/components/ai/meta";
import { SitesShell } from "@/components/sites/SitesShell";
import { sitesFacts } from "@/components/sites/facts";
import { sitesStrings } from "@/components/sites/strings";
import { SitesHero } from "@/components/sections/sites-page/SitesHero";
import { SitesFears } from "@/components/sections/sites-page/SitesFears";
import { SitesFormats } from "@/components/sections/sites-page/SitesFormats";
import { SitesPrice } from "@/components/sections/sites-page/SitesPrice";
import { SitesHow } from "@/components/sections/sites-page/SitesHow";
import { SitesFaq, sitesFaqItems } from "@/components/sections/sites-page/SitesFaq";
import { SitesContact } from "@/components/sections/sites-page/SitesContact";
import { PageJsonLd } from "@/components/seo/graph";

export async function generateMetadata({ params }: PageProps<"/[locale]/dyzain-i-saity">) {
  const { locale } = await params;
  return aiMetadata({ locale, namespace: "sites.meta", path: "/dyzain-i-saity" });
}

/**
 * «Дизайн і розробка сайтів» — the sites section's own page (the main page's block 2, row 01, leads here): 1 the first
 * screen → 2 the formats with the sample sites → 3 the price with a live sample → 4 questions → 5 how we work, one line
 * and a field (the owner, 1 Dec 2026: the questions before it) → 6 the request. Ported from the static page (the working folder's dyzain-i-saity/index.html), as the AI pages were.
 */
export default async function SitesPage({ params }: PageProps<"/[locale]/dyzain-i-saity">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sites");
  const facts = sitesFacts(locale);
  const nav = [
    { href: "#formats", text: t("nav.formats") },
    { href: "#kalkuliator", text: t("nav.design") },
    // (the owner, 1 Dec 2026: the questions before «Як працюємо», in the menu as on the page)
    { href: "#faq", text: t("x.nav.faq") },
    { href: "#how", text: t("nav.how") },
    { href: "#contact", text: t("x.nav.lead"), bar: false },
    { href: aiHref(locale, "/"), text: t("x.nav.home"), bar: false },
  ];
  return (
    <SitesShell
      nav={nav}
      footerLinks={[...nav.slice(0, 5), { href: aiHref(locale, "/"), text: studioName }]}
      cta={{ href: "#contact", text: t("cta") }}
      barCta={{ href: "#contact", text: t("topbar.cta") }}
      claim={t("foot.claim")}
      strings={await sitesStrings()}
    >
      <SitesHero facts={facts} />
      <PageShell>
        <SitesFormats facts={facts} />
        {/* phones: «Як працюємо» here, block 2 not shown (the owner, 2 Dec 2026); computers: after the questions */}
        <SitesHow facts={facts} place="phone" />
        {/* the doubts and the answers (the owner, 8 Dec 2026: the offer as PAS), right under block 2 on computers and under
            the phones' «Як працюємо» in its place, just before the calculator their link leads to (the owner, 8 Dec 2026) */}
        <SitesFears />
        <SitesPrice facts={facts} />
        <SitesFaq facts={facts} />
        <SitesHow facts={facts} />
        <SitesContact />
        {/* (QA 19 Oct, S-15) the main page's PageShell fades in blocks marked data-sr (ScrollReveals); this page has its own
            scenes and none, and GSAP warned «target not found» on the empty list. One empty, unseen mark keeps it quiet */}
        <i data-sr="" hidden aria-hidden="true" />
      </PageShell>
      {/* the studio, the service with its prices and the questions for search engines and AI */}
      <PageJsonLd locale={locale} path="/dyzain-i-saity" meta="sites.meta" service="sites" faq={await sitesFaqItems(facts)} />
    </SitesShell>
  );
}
