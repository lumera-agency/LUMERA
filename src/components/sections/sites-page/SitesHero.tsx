/* eslint-disable @next/next/no-img-element -- the stills and the board's pictures are set, swapped and sliced by the page's script (runtime) */
import { Fragment } from "react";
import { preload } from "react-dom";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowIcon } from "@/components/ui/icons/ArrowIcon";
import { SitesDropletSlot } from "@/components/sites/hero-fx/SitesDropletSlot";
import type { SitesFacts } from "@/components/sites/facts";
import { HeroFlux } from "@/components/sites/hero-fx/HeroFlux";
import { TitleFx } from "@/components/sites/hero-fx/TitleFx";

/**
 * 1 · the first screen, «Плакат». On a computer (the owner's pick of five settings, 5 Nov 2026) «ДИЗАЙН І РОЗРОБКА»
 * across the top, «САЙТІВ.» in ember on the right under it, both in Sofia Sans Extra Condensed, the droplet of liquid
 * metal in front of everything (the still, then the live droplet: SitesDropletSlot), the sample site «Ваш бренд» bottom
 * left and the three prices bottom right (from the engine: data-fprice); no formats and no button there, the topbar has
 * «Обговорити». Upright (a phone, a tablet held upright) the poster of 20 Oct as it was: the words round the droplet,
 * the formats' lead (a tablet), the prices and the button, the sample site under them. No numbers on the labels or the
 * prices (the owner, 5 Nov). The sample site is assembled block by block once (scene «build»). On a computer block 2
 * slides over the pinned first screen again (the owner, 10 Nov 2026: data-cover, sites-runtime initCover); on a phone
 * it scrolls in after it. Under the H1 one line, the offer (the owner, 26 Nov 2026); three facts with large figures
 * and under them the one button, «Отримати ціну й терміни», which opens into a field for a phone or a Telegram name
 * (the owner, 30 Nov 2026, in place of the page's Google PageSpeed line and of «Обговорити проєкт»). The prices and the
 * sample site lead to block 2. On a phone the first screen keeps the contact dock's room at its foot (the dock is on
 * from the start here). Rules: sites-hero.css.
 */
const FORMATS = [
  { key: "landing", name: "hg.f1" },
  { key: "corporate", name: "hg.f2" },
  { key: "ecommerce", name: "hg.f3" },
] as const;

export async function SitesHero({ facts: F }: { facts: SitesFacts }) {
  const t = await getTranslations("sites");
  const locale = await getLocale();
  // the lead's italic face is fetched with the page where the lead shows (the sheet: a phone on its side, a tablet
  // upright; hidden on an upright phone and on the computer's poster, sites-hero.css): the line never re-wraps when it
  // arrives, and nowhere else is it fetched for nothing
  const sheet = "(max-width: 760px) and (orientation: landscape), (min-width: 761px) and (max-aspect-ratio: 999/1000), (orientation: landscape) and (max-height: 500px)";
  for (const script of ["cyrillic", "latin"]) {
    preload(`/fonts/sites/source-serif-4-italic-400-${script}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous", media: sheet });
  }
  // the computer's words wait unseen for their face (font-display: block): it comes with the page, both files («сайтів.»'s
  // full stop is in the Latin one)
  preload("/fonts/sofia-sans-xc-cyrillic.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/sofia-sans-xc-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  const label = (text: string, area: string) => (
    <p className={`st-hg__k st-hg__k--${area}`} aria-hidden="true">{text}</p>
  );
  return (
    <section className="ai-hero ai-hero--center st-hero st-hg" id="top" aria-labelledby="st-title" data-cover="">
      <div className="ai-hero__bg" aria-hidden="true"><HeroFlux tone="mono" still /></div>
      <div className="ai-hero__in">
        <div className="ai-hero__copy st-hg__grid">
          <h1 className="s-head__title s-head__title--stone ai-hero__title st-hg__title" id="st-title">
            <Title raw={t.raw("hero.title") as string} />
            <TitleFx />
          </h1>
          {/* the line under the H1 (the owner, 26 Nov 2026): the offer in one sentence, the layout's 48 hours after the
              call first (29 Nov 2026; the hours' start is in block 4 and the FAQ). Upright under «САЙТІВ.», on the
              computer's sheet in the right column above the prices (sites-hero.css) */}
          <p className="st-hg__sub">{t("hero.sub")}</p>
          {/* the three facts and, under them, the way to ask (the owner, 30 Nov 2026: in place of the PageSpeed line and
              of «Обговорити проєкт»). On the computer's sheet in the room under «ДИЗАЙН І РОЗРОБКА», over the sample
              site; upright under the offer (sites-hero.css) */}
          <div className="st-hg__terms">
            <Facts t={t} />
            <Ask t={t} locale={locale} />
          </div>
          {/* the poster's corners (sites-hero.css): on a computer each a block of its own, upright their parts join the column */}
          <div className="st-hg__corner st-hg__corner--tl">
            {label(t("nav.formats"), "lead")}
            <PillLead raw={t.raw("hg.lead") as string} />
          </div>
          {/* the droplet in its own box (decoration) */}
          <div className="st-hg__stone" aria-hidden="true">
            <div className="ai-hero__rock">
              <i className="ai-hero__glow" />
              {/* the still: the droplet at rest, at the canvas' size and framing (square, centred on the body: 720 and 1072 px);
                  shown only where nothing can move (no WebGL: sites-hero.css, .is-still), so it
                  is asked for last; sizes ≈ the canvas' width (11.6 em of --hg-st), never below 0 on a low screen */}
              <img
                className="ai-hero__stone"
                src="/img/droplet/droplet-1072.webp"
                srcSet="/img/droplet/droplet-720.webp 720w, /img/droplet/droplet-1072.webp 1072w"
                sizes="(max-width: 760px) and (max-height: 700px) 300px, (max-width: 760px) calc(145vh - 680px), (max-height: 640px) 310px, calc(145vh - 580px)"
                width={1072}
                height={1072}
                alt=""
                decoding="async"
                fetchPriority="low"
              />
              <SitesDropletSlot />
            </div>
          </div>
          <div className="st-hg__corner st-hg__corner--bl">
          {label(t("hg.px"), "px")}
          {/* the three formats: name, «від», the sum (from the engine; the runtime refills data-fprice); the sums readable
              in Clarity's recordings (lib/analytics/clarity.ts). Each row a link to its format in block 2 (the owner, 30
              Nov 2026; sites-runtime data-fmt-link), ember only under the pointer */}
          <ul className="st-hg__px" data-clarity-unmask="true">
            {FORMATS.map((f) => (
              <li className="st-hg__pi" key={f.key}>
                <a className="st-hg__pa" href={`#fmt-tab-${f.key}`} data-fmt-link={f.key}>
                  <span className="st-hg__pt">{t(f.name)}</span>{" "}
                  <span className="st-hg__pp">
                    <span className="st-hg__from">{t("from")}</span> <b data-fprice={f.key}>{F[f.key]}</b>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          </div>
          <i className="st-hg__mark st-hg__mark--tl" aria-hidden="true" />
          <i className="st-hg__mark st-hg__mark--tr" aria-hidden="true" />
          <i className="st-hg__mark st-hg__mark--bl" aria-hidden="true" />
          <i className="st-hg__mark st-hg__mark--br" aria-hidden="true" />
        </div>
        <Show t={t} />
      </div>
    </section>
  );
}

/*
 * The three facts (hg.facts): a large figure in the poster's face, white, a small mono caption under it in two lines
 * (the message's line break), a hairline between them; no icons, frames or colour (the owner, 30 Nov 2026). Each reads
 * as one phrase, «3 дні лендінг під ключ». Readable in Clarity's recordings, as the prices are.
 */
const FACTS = ["1", "2", "3"] as const;
function Facts({ t }: { t: Awaited<ReturnType<typeof getTranslations<"sites">>> }) {
  return (
    <ul className="st-hg__facts" data-clarity-unmask="true">
      {FACTS.map((k) => (
        <li className="st-hg__fact" key={k}>
          <b className="st-hg__fn">{t(`hg.facts.${k}.n`)}</b>{" "}
          <span className="st-hg__fc">{t(`hg.facts.${k}.c`)}</span>
        </li>
      ))}
    </ul>
  );
}

/*
 * The way to ask (the owner, 30 Nov 2026): one pill, «Отримати ціну й терміни», in the header button's shape and type
 * and «САЙТІВ.»'s ember. A click opens it in place into one field, a phone or a Telegram name, as wide as the facts
 * (sites-runtime initAsk); the request goes to the studio's chat as the forms' do (api/lead, form «hero»). Without
 * scripts the pill stays a pill and does nothing; the topbar's «Обговорити» leads to the form.
 */
function Ask({ t, locale }: { t: Awaited<ReturnType<typeof getTranslations<"sites">>>; locale: string }) {
  return (
    <form className="st-ask" data-ask="" data-endpoint="/api/lead" data-clarity-mask="true" noValidate aria-label={t("hg.ask.btn")}>
      <input type="hidden" name="lang" defaultValue={locale} />
      <input type="hidden" name="task" defaultValue="Сайт" />
      <input type="hidden" name="form" defaultValue="hero" />
      {/* a field people never see or reach: a bot that fills it in is ignored by /api/lead */}
      <div className="lead-form__hp" aria-hidden="true">
        <label>
          Fax <input type="text" name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="btn btn--primary st-ask__open" type="button" aria-expanded="false" aria-controls="st-ask-row" data-ask-open="">
        <span className="btn__label">{t("hg.ask.btn")}</span>
        <ArrowIcon />
      </button>
      <div className="st-ask__row" id="st-ask-row">
        <label className="visually-hidden" htmlFor="st-ask-in">{t("hg.ask.l")}</label>
        <input className="st-ask__in" id="st-ask-in" name="contact" type="text" autoComplete="tel" placeholder={t("hg.ask.l")} aria-describedby="st-ask-err" maxLength={64} />
        <button className="st-ask__go" type="submit" aria-label={t("hg.ask.send")} title={t("hg.ask.send")}>
          <ArrowIcon />
        </button>
      </div>
      <p className="st-ask__err" id="st-ask-err" hidden>{t("hg.ask.err")}</p>
      <p className="st-ask__err" data-ask-fail="" role="alert" tabIndex={-1} hidden>{t("x.form.fail._")}</p>
      <p className="st-ask__done" data-ask-done="" tabIndex={-1} hidden>
        <span className="check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" /></svg></span>
        <span>{t("hg.ask.done")}</span>
      </p>
    </form>
  );
}

/*
 * The H1 (hero.title: «<line>Дизайн і розробка</line> <line><hl>сайтів</hl></line>»): its four words, each set per
 * screen by sites-hero.css (.st-h1), there from the first paint. The screen reader gets the plain sentence
 * (.visually-hidden), the set words are aria-hidden.
 */
function Title({ raw }: { raw: string }) {
  const lines = [...raw.matchAll(/<line>(.*?)<\/line>/g)].map((match) => match[1]);
  const [design, and, ...rest] = (lines[0] ?? "").split(/\s+/); // «Дизайн» «і» «розробка» (\s also takes a no-break space)
  const key = (lines[1] ?? "").replace(/<\/?hl>/g, "");
  // one word, not a span a letter: the face's kerning holds
  const code = rest.join(" ");
  return (
    <>
      <span className="visually-hidden">{`${lines[0] ?? ""} ${key}`}</span>
      {/* lang: the face's own letterforms on both pages. Its Russian ones (locl for RUS: «Д» flat on top) showed only
          here, never in TitleFx's canvas (a canvas draws without a language), so «Д» changed shape the moment the
          canvas took the words over (the owner, 10 Nov 2026). Hidden from screen readers: it sets only the shapes */}
      <span className="st-h1" aria-hidden="true" lang="uk">
        {/* (the spaces between the words keep the page's text readable for search engines and AI; the grid and the
            absolutely placed words draw nothing for them) */}
        <span className="st-h1__m st-h1__a"><span className="tone">{design}</span></span>{" "}
        <span className="st-h1__m st-h1__i"><span className="tone">{and}</span></span>{" "}
        <span className="st-h1__m st-h1__b"><span className="tone st-h1__code">{code}</span></span>{" "}
        <span className="st-h1__m st-h1__s"><span className="tone"><em className="hl">{key}</em></span></span>
      </span>
    </>
  );
}

/*
 * The lead (hg.lead: hero.lead's words, «[n]» where a pill goes, «*…*» the italic end): after each format a pill with
 * a crop of its sample (Фуксія's pink hall, Петроль's orange chair, Кольорова тінь's glass), as the clinic sample's
 * manifesto does (clinic.css .cl-mani__pill). Each pill is glued to its word and its comma (no break inside), so it
 * never starts or ends a line alone. The pills are decoration (aria-hidden): the sentence reads as hero.lead.
 */
const PILLS = ["/img/sites/hg-pill-landing.webp", "/img/sites/hg-pill-corp.webp", "/img/sites/hg-pill-shop.webp"];
function PillLead({ raw }: { raw: string }) {
  const parts = raw.split(/(\S+ \[\d\][,:.;]?|\*[^*]+\*)/).filter(Boolean);
  return (
    <p className="ai-hero__lead st-hg__lead st-hg__mani">
      {parts.map((part, i) => {
        const pill = part.match(/^(\S+) \[(\d)\](.*)$/);
        if (pill) {
          const n = Number(pill[2]);
          return (
            <span className="st-hg__nb" key={i}>
              {pill[1]}{"\u00a0"}
              <span className="st-hg__pill" aria-hidden="true" style={{ "--i": n } as React.CSSProperties}>
                <img src={PILLS[n - 1]} width={160} height={66} alt="" decoding="async" />
              </span>
              {pill[3]}
            </span>
          );
        }
        const em = part.match(/^\*(.+)\*$/);
        return em ? <em className="st-hg__ser" key={i}>{em[1]}</em> : <Fragment key={i}>{part}</Fragment>;
      })}
    </p>
  );
}

/* the sample site on a computer and a phone (decoration: the same words are in the blocks below). Its parts come in
   block by block once, in the order a visitor reads them (scene «build»). A click on it opens the landing's example in
   block 2 (the owner, 30 Nov 2026: «кликабельным делаете сам макет: стрелка ↗ в его адресной строке и курсор»): a
   pointer's shortcut, kept from the keyboard and screen readers, who reach the same through the prices and «Формати».
   Its own buttons drawn grey (sites-hero.css), so they never pass for the page's */
function Show({ t }: { t: Awaited<ReturnType<typeof getTranslations<"sites">>> }) {
  return (
    <div className="ai-hero__visual">
      <a className="st-show" href="#fmt-tab-landing" data-fmt-link="landing" data-scene="build" data-scene-start="0.2" aria-hidden="true" tabIndex={-1} title={t("hg.show")}>
        <div className="st-win st-show__desk">
          <div className="st-win__bar"><i /><i /><i /><span className="st-win__url">vash-sait.ua<span className="st-win__go">↗</span></span><span className="ai-sample">{t("x.sample")}</span></div>
          <div className="st-view">
            <div className="ms ms--auth" data-ms="">
              <div className="ms-nav" data-b="">
                <span className="ms-logo"><i /><span>{t("ms.brand")}</span></span>
                <span className="ms-links"><span>{t("ms.nav.1")}</span><span>{t("ms.nav.2")}</span><span>{t("ms.nav.3")}</span><span>{t("ms.nav.4")}</span></span>
                <span className="ms-btn ms-btn--sm">{t("ms.cta")}</span>
              </div>
              <div className="ms-hero">
                <p className="ms-tag" data-b=""><i /><span>{t("ms.tag")}</span></p>
                <p className="ms-h" data-b="">{t("ms.h")}</p>
                <p className="ms-p" data-b="">{t("ms.p")}</p>
                <p className="ms-acts" data-b=""><span className="ms-btn">{t("ms.cta")}</span><span className="ms-btn ms-btn--line">{t("ms.nav.3")}</span></p>
                <div className="ms-obj" data-b=""><i className="ms-obj__glow" /><img src="/img/ai/lock-stone.webp" width="520" height="626" alt="" loading="lazy" decoding="async" /></div>
                <p className="ms-n" data-b=""><b>01</b><span>{t("ms.n")}</span></p>
              </div>
              <div className="ms-row" data-b="">
                <div className="ms-card"><b>01</b><span>{t("ms.tag")}</span><em>{t("ms.price")}</em></div>
                <div className="ms-card"><b>02</b><span>{t("ms.tag")}</span><em>{t("ms.price")}</em></div>
                <div className="ms-card"><b>03</b><span>{t("ms.tag")}</span><em>{t("ms.price")}</em></div>
              </div>
            </div>
            {/* the page as blocks: six labelled bands, then the first one becomes the first screen (scene «build») */}
            <div className="st-build">
              <i className="st-build__grow" />
              <p className="st-build__b"><b>01</b><span>{t("blk.1._")}</span></p>
              <p className="st-build__b"><b>02</b><span>{t("blk.2._")}</span></p>
              <p className="st-build__b"><b>03</b><span>{t("blk.3._")}</span></p>
              <p className="st-build__b"><b>04</b><span>{t("blk.4._")}</span></p>
              <p className="st-build__b"><b>05</b><span>{t("blk.5._")}</span></p>
              <p className="st-build__b"><b>06</b><span>{t("blk.6._")}</span></p>
            </div>
          </div>
        </div>
        <div className="st-phone st-show__phone">
          <div className="st-view">
            <div className="ms ms--auth ms--m" data-ms="">
              <div className="ms-nav" data-b="">
                <span className="ms-logo"><i /><span>{t("ms.brand")}</span></span>
                <span className="ms-burger"><i /><i /></span>
              </div>
              <div className="ms-hero">
                <p className="ms-tag" data-b=""><i /><span>{t("ms.tag")}</span></p>
                <p className="ms-h" data-b="">{t("ms.h")}</p>
                <div className="ms-obj" data-b=""><i className="ms-obj__glow" /><img src="/img/ai/lock-stone.webp" width="520" height="626" alt="" loading="lazy" decoding="async" /></div>
                <p className="ms-acts" data-b=""><span className="ms-btn">{t("ms.cta")}</span></p>
              </div>
              <div className="ms-row" data-b="">
                <div className="ms-card"><b>01</b><span>{t("ms.tag")}</span><em>{t("ms.price")}</em></div>
              </div>
            </div>
          </div>
        </div>
      </a>
      <button className="ai-replay st-show__replay" type="button" data-replay="build" aria-label={t("replay.build")}><span aria-hidden="true">↻</span> <span>{t("x.replay")}</span></button>
    </div>
  );
}
