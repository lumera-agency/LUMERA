"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { dpx, topbarHeight } from "@/lib/css";
import { PAGE_NAV, type NavCta, type NavLink } from "@/content/nav";
import { ButtonLink } from "@/components/ui/button/Button";
import { LogoContent } from "@/components/ui/logo/Logo";
import { RollText } from "@/components/fx/roll-text/RollText";
import { LangSwitch } from "@/components/layout/lang-switch/LangSwitch";
import { menu, useMenuOpen } from "@/components/layout/menu/menu-store";
import { ScrollTopLink } from "@/components/layout/page-nav/ScrollTopLink";
import { useSiteNav } from "@/components/layout/site-nav/SiteNavProvider";
import { NavChevron, NavPanel } from "@/components/layout/site-nav/NavPanel";
import { Contacts } from "@/components/layout/site-nav/Contacts";
import { navDisclosure, type NavDisclosure } from "@/components/layout/site-nav/disclosure";
import "./topbar.css";

/** The bar's last state: a language switch renders the page anew, and the new bar starts as the old one was rather
 *  than sliding in again (the first render, hydrating, gets false as the server did). */
let lastShown = false;

/**
 * The compact page navigation: appears only once the hero has scrolled away. «Послуги ⌄» leads it on every page (its
 * panel hangs under the bar: NavPanel), then the page's own blocks. On phones the menu button opens the site menu
 * (MenuSheet). Another page passes its own links and CTA (ready text) and,
 * with `always`, keeps the bar on from the start (a page whose first screen has no header of its own); with `home`, its
 * logo leads to the main page instead of back to the top.
 */
export function Topbar({ links, cta, always = false, home }: { links?: readonly NavLink[]; cta?: NavCta; always?: boolean; home?: string } = {}) {
  const t = useTranslations();
  const [shown, setVisible] = useState(() => lastShown);
  const visible = always || shown;
  const open = useMenuOpen();
  // the main page's own «Послуги» block: the panel stands for it
  const items = links ?? PAGE_NAV.filter((l) => l.href !== "#services").map((l) => ({ href: l.href, text: t(l.label), bar: !("bar" in l) }));
  const action = cta ?? { href: "#contact", text: t("cta.discuss") };
  const nav = useSiteNav();
  // a link to a service's page («Сайти» on the ads page): the panel has it already
  const covered = new Set(nav.services.map((s) => s.href));
  const root = useRef<HTMLDivElement>(null);
  const panels = useRef<NavDisclosure | null>(null);

  useEffect(() => {
    if (!root.current) return;
    const ctl = navDisclosure(root.current);
    panels.current = ctl;
    return () => ctl.destroy();
  }, []);
  // the bar slides away: its panel goes with it
  useEffect(() => {
    if (!visible) panels.current?.close();
  }, [visible]);

  // the contact pill takes the room the bar has (26 Nov 2026): all three buttons, the phone alone (its card has
  // Telegram and Viber) or none, whichever leaves the page's links clear of the bar's end; looked at again whenever
  // the bar or its links change size (a page with seven links, the ads page, runs out of room first)
  useEffect(() => {
    const bar = root.current;
    if (!always || !bar) return;
    const nav = bar.querySelector<HTMLElement>(".topbar__nav");
    const end = bar.querySelector<HTMLElement>(".topbar__end");
    if (!nav || !end) return;
    const ROOM = 16;
    const shown = (el: Element) => el.getBoundingClientRect().width > 0;
    const room = () => {
      const links = [...nav.querySelectorAll(":scope > .nav__link, :scope > .topbar__div")].filter(shown);
      if (!links.length) return Infinity;
      const right = Math.max(...links.map((el) => el.getBoundingClientRect().right));
      const left = Math.min(...[...end.children].filter(shown).map((el) => el.getBoundingClientRect().left));
      return left - right;
    };
    let busy = false;
    const fit = () => {
      if (busy) return;
      busy = true;
      bar.classList.remove("topbar--snug", "topbar--tight");
      if (room() < ROOM) {
        bar.classList.add("topbar--snug");
        if (room() < ROOM) bar.classList.add("topbar--tight");
      }
      busy = false;
    };
    fit();
    const sized = new ResizeObserver(() => requestAnimationFrame(fit));
    sized.observe(bar);
    sized.observe(nav);
    document.fonts?.ready.then(fit);
    return () => sized.disconnect();
  }, [always]);

  useEffect(() => {
    if (always) return;
    // the page after the hero decides (on touch screens the hero is sticky and never leaves), checked
    // on every scroll and resize: an observer only speaks at a crossing, and a jump, a glide overridden
    // half-way or a restored page could leave the bar out over the hero's own header
    const page = document.querySelector("[data-page]");
    if (!page) return;
    let queued = 0;
    // (the page's place in the document and the line it crosses are measured when they can change, not each frame:
    // the box and the root's styles read after the scroll's own writes had the browser recompute styles and layout
    // again on every frame of a scroll; 10 Nov 2026)
    let pageTop = 0;
    let line = 0;
    const measure = () => {
      pageTop = page.getBoundingClientRect().top + window.scrollY;
      line = topbarHeight() + dpx(8);
    };
    let shown: boolean | null = null;
    const check = () => {
      queued = 0;
      const show = pageTop - window.scrollY <= line;
      // (React only when it changes: a state set on every frame, even to the same value, still cost a render pass)
      if (show === shown) return;
      shown = show;
      lastShown = show;
      setVisible(show);
    };
    const queue = () => {
      if (!queued) queued = requestAnimationFrame(check);
    };
    const remeasure = () => {
      measure();
      queue();
    };
    measure();
    queue();
    // the page moves down or up as what is above it changes size (the hero, its fonts and pictures coming in)
    const sized = new ResizeObserver(remeasure);
    sized.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("pageshow", remeasure);
    return () => {
      cancelAnimationFrame(queued);
      sized.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("pageshow", remeasure);
    };
  }, [always]);

  return (
    <div className={cn("topbar", visible && "is-visible")} data-topbar inert={!visible} ref={root}>
      {home ? (
        <a className="logo logo--sm" href={home} aria-label={t("logo.home")}>
          <LogoContent />
        </a>
      ) : (
        <ScrollTopLink className="logo logo--sm" aria-label={t("logo.top")}>
          <LogoContent />
        </ScrollTopLink>
      )}
      {/* phones: the languages beside the logo (the left: who and in which language; the right: the
          button and the menu); wider screens keep theirs at the end */}
      <LangSwitch className="lang--start" />
      <nav className="topbar__nav" aria-label={t("topbar.nav.label")}>
        <button className="nav__link nav__trigger" type="button" aria-expanded="false" aria-controls="tbp-services" data-navp-trigger="services">
          <span>
            <RollText>{nav.labels.services}</RollText>
          </span>
          <NavChevron />
        </button>
        <NavPanel kind="services" id="tbp-services" />
        <NavPanel kind="cases" id="tbp-cases" />
        <span className="topbar__div" aria-hidden="true" />
        {items.filter((l) => l.bar !== false && !covered.has(l.href)).map((l) => (
          <a key={l.href} className="nav__link" href={l.href} data-navp-plain="">
            <span><RollText>{l.text}</RollText></span>
          </a>
        ))}
      </nav>
      <div className="topbar__end">
        <LangSwitch />
        {/* the other pages' bar takes the main page header's contact pill: Telegram, Viber, the phone (the owner,
            26 Nov 2026); phones have the dock at the screen's foot instead */}
        {always && <Contacts />}
        {/* (its first word alone up to 400 px, topbar.css: «Обговорити проєкт» pushed «Меню» off a 360 px phone) */}
        <ButtonLink href={action.href} variant="ghost" size="xs">
          {action.text.split(" ")[0]}
          {action.text.includes(" ") && <span className="topbar__cta-rest">{action.text.slice(action.text.indexOf(" "))}</span>}
        </ButtonLink>
        <button className="topbar__menu" type="button" aria-expanded={open} aria-controls="site-menu" aria-label={t("topbar.menu")} onClick={(e) => menu.toggle(e.currentTarget)}>
          <i />
          <i />
          <span className="topbar__menu-label" aria-hidden="true">{t("topbar.menu")}</span>
        </button>
      </div>
      <div className="navp-scrim" aria-hidden="true" data-navp-scrim="" />
    </div>
  );
}
