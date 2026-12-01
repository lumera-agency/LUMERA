import { getTranslations, setRequestLocale } from "next-intl/server";
import { SmoothScroll } from "@/components/fx/smooth-scroll/SmoothScroll";
import { Topbar } from "@/components/layout/topbar/Topbar";
import { MenuSheet } from "@/components/layout/menu/MenuSheet";
import { PageShell } from "@/components/layout/page/PageShell";
import { Footer } from "@/components/layout/footer/Footer";
import { BackToTop } from "@/components/fx/back-to-top/BackToTop";
import { Hero } from "@/components/sections/hero/Hero";
import { What } from "@/components/sections/what/What";
import { Services } from "@/components/sections/services/Services";
import { Manifesto } from "@/components/sections/manifesto/Manifesto";
import { Why } from "@/components/sections/why/Why";
import { Approach } from "@/components/sections/approach/Approach";
import { Pricing } from "@/components/sections/pricing/Pricing";
import { Faq } from "@/components/sections/faq/Faq";
import { Contact } from "@/components/sections/contact/Contact";
import { mainFaqItems } from "@/components/sections/faq/items";
import { PageJsonLd } from "@/components/seo/graph";
import { PromoBar } from "@/components/sites/SitesPromo";
import { PromoPage } from "@/components/promo/PromoPage";
import { aiHref } from "@/components/ai/links";

/**
 * The page: the blocks in reading order (v2): 1 the first screen → 2 what we do → 3 the services →
 * the manifesto → 4 why ECLO → 5 prices → 6 the approach → 7 questions → 8 the request.
 * Each block is one component in components/sections/.
 */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const promo = await getTranslations("sites");
  return (
    <>
      <SmoothScroll />
      <main>
        <Hero />
        <Topbar />
        <PromoBar t={promo} home={aiHref(locale, "/dyzain-i-saity")} />
        <PromoPage page="home" />
        {/* (not the services, the approach or the prices: pinned, or growing as the configurator comes in) */}
        <PageShell skip="#what, #manifesto, #why, #faq, #contact">
          <What />
          <Services />
          <Manifesto />
          <Why />
          <Pricing />
          <Approach />
          <Faq />
          <Contact />
        </PageShell>
        {/* the studio, the site, this page and its questions for search engines and AI */}
        <PageJsonLd locale={locale} path="/" meta="meta" faq={await mainFaqItems()} />
      </main>
      <Footer />
      <MenuSheet />
      {/* steps aside over block 4's arrows (phones), the ride's HUD and arrows, the configurator's preview and price card, and the footer (it has its own link up); rises over the bar */}
      <BackToTop label={t("footer.up.span")} />
    </>
  );
}
