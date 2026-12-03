import { getLocale, getTranslations } from "next-intl/server";
import { PAGE_NAV, type NavCta, type NavLink } from "@/content/nav";
import { ButtonLink } from "@/components/ui/button/Button";
import { LangSwitch } from "@/components/layout/lang-switch/LangSwitch";
import { ScrollTopLink } from "@/components/layout/page-nav/ScrollTopLink";
import { rich } from "@/lib/rich";
import { getSiteNav } from "@/content/site-nav";
import { aiHref } from "@/components/ai/links";
import { Wordmark } from "./Wordmark";
import { FooterMap } from "./FooterMap";
import "./footer.css";

/**
 * The footer: the claim and CTA, the page index, the map of the site (FooterMap), the bottom line, and the brand's name
 * in liquid chrome. Another page passes its own claim, CTA and index (ready text); the main page uses its messages and
 * PAGE_NAV. The top (the owner, 3 Nov, on every page): the claim large with its CTA on one half; on the other, past a
 * hairline, the index as rows with an arrow each, whose own hairline draws itself in lime as the pointer comes (the
 * plain pointer there, the cursor's lens over the claim).
 */
export async function Footer({ claim, links, cta }: { claim?: React.ReactNode; links?: readonly NavLink[]; cta?: NavCta } = {}) {
  const t = await getTranslations();
  const locale = await getLocale();
  const nav = await getSiteNav(locale);
  // a link to a service's page («Дизайн і розробка сайтів» on the ads page): the map below has it already
  const services = new Set(nav.services.map((s) => s.href));
  const items = (links ?? PAGE_NAV.map((l) => ({ href: l.href, text: t(l.label) }))).filter((l) => !services.has(l.href));
  const action = cta ?? { href: "#contact", text: t("cta.discuss") };
  const words = claim ?? t.rich("footer.claim", rich);
  return (
    <footer className="footer">
      <div className="container footer__top">
        <div className="footer__lead">
          <p className="footer__claim" data-cursor-lens="">{words}</p>
          <ButtonLink href={action.href} variant="primary" size="sm">{action.text}</ButtonLink>
        </div>
        <nav className="footer__index" aria-label={t("footer.nav.label")}>
          {items.map((l) => (
            <a key={l.href} href={l.href} className="footer__row">
              <i className="footer__row-line" aria-hidden="true" />
              <span className="footer__row-name">{l.text}</span>
              <span className="footer__row-go" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
      <FooterMap />
      <div className="container footer__bottom">
        <p className="footer__legal">
          {/* «© 2026 ECLO Studio»: nothing in it to translate, the name kept as it is (translate="no", 2 Dec 2026) */}
          <span translate="no">{t("footer.legal")}</span>
          {/* how companies pay (the owner, 3 Dec 2026: «оплата на ФОП для компаний», without the name) */}
          <span className="footer__fop">{t("footer.fop")}</span>
          {/* the privacy policy, from every page (the owner, 13 Nov 2026); the lens steps aside over it and it lights
              up as the map's links do (the owner, 15 Nov 2026: clear that the pointer is on a link) */}
          <a className="footer__privacy" href={aiHref(locale, "/polityka-konfidentsiinosti")}>
            <span className="footer__privacy-t">{t("footer.privacy")}</span>
          </a>
        </p>
        <div className="footer__end">
          <LangSwitch />
          <ScrollTopLink className="footer__up">
            <span>{t("footer.up.span")}</span>{" "}
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19.5v-15M6 10.5l6-6 6 6" /></svg>
          </ScrollTopLink>
        </div>
      </div>
      <Wordmark />
    </footer>
  );
}
