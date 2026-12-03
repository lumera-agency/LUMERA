/* eslint-disable @next/next/no-img-element -- two fixed stills per example, lazy, each language its own */
import type { getTranslations } from "next-intl/server";

/** the two sites made for clients at the template's price (the owner, 1 Dec 2026: «airfrost тоже это один ценой сегмент
 *  за 200»): their first screens on a computer and a phone, captured once (WebP, each language its own), a caption,
 *  and the live site in a new tab. Volter first (the spec's example) */
export const EXAMPLES = ["volter", "airfrost"] as const;

/** the whole-screen view's tiles (public/img/sites/full, captured 3 Dec 2026 with their sections all drawn): a phone at
 *  390 CSS px, twice as dense (780 px wide, tiles 1 950 px tall), a computer at 1 440 (tiles 1 500 tall); [tiles, the
 *  page's height in px]. Volter's long page is taken to its comparison table, Airfrost's whole */
const FULL: Record<(typeof EXAMPLES)[number], Record<"uk" | "ru", { m: [number, number]; d: [number, number] }>> = {
  volter: { uk: { m: [15, 28000], d: [7, 10500] }, ru: { m: [15, 28000], d: [7, 10500] } },
  airfrost: { uk: { m: [13, 24340], d: [6, 8117] }, ru: { m: [13, 24734], d: [6, 8112] } },
};

const ICO_FULL = (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" /></svg>
);

type T = Awaited<ReturnType<typeof getTranslations<"sites">>>;
/**
 * The «Лендінг Старт» stage's right side: one example at a time in the stage's own computer-and-phone frame (sites.css
 * .st-dev), a switch between the two (sites-runtime initExamples; without scripts the first stays), the caption, «Відкрити
 * сайт ↗». Real sites, so no «Приклад · дані умовні» chip: the frame's bar carries the address. The pictures load only
 * once the stage is shown (lazy, the stage is hidden until its tab is chosen). «На весь екран» (the owner, 3 Dec 2026:
 * «функцию открыть на весь экран, как на моб, так и на десктопе») opens the site shown in the whole-screen view
 * (FullView; a click on the frame too). On a phone, in the calculator, the caption's two lines are not shown (the owner,
 * 3 Dec 2026: «на моб версии убрать»): the switch names the site
 */
export function Examples({ t, locale, compact = false }: { t: T; locale: string; compact?: boolean }) {
  const lang = locale === "ru" ? "ru" : "uk";
  return (
    <div className={compact ? "st-ex st-ex--calc" : "st-stage__art st-ex"} data-ex="" data-scene={compact ? undefined : "stage-tpl"}>
      <div className="st-ex__top">
        {/* the switch first: which site the frame shows (the same one in block 2 and in the calculator) */}
        <div className="st-ex__sw" role="group" aria-label={t("tpl.ex.label")}>
          {EXAMPLES.map((k, i) => (
            <button className="st-ex__b" type="button" aria-pressed={i === 0 ? "true" : "false"} data-ex-show={k} key={k} translate="no">{t(`tpl.ex.${k}.n`)}</button>
          ))}
        </div>
        <button className="st-full st-full--ex" type="button" aria-haspopup="dialog" aria-controls="st-fs" data-fs-open="">
          {ICO_FULL}
          <span>{t("full.open")}</span>
        </button>
      </div>
      {EXAMPLES.map((k, i) => {
        const full = FULL[k][lang];
        return (
          <figure
            className="st-ex__item"
            data-ex-item={k}
            key={k}
            hidden={i > 0}
            data-fs-name={t(`tpl.ex.${k}.n`)}
            data-fs-host={t(`tpl.ex.${k}.host`)}
            data-fs-url={t(`tpl.ex.${k}.url`)}
            data-fs-base={`/img/sites/full/${k}${lang === "ru" ? "-ru" : ""}`}
            data-fs-m={full.m.join(",")}
            data-fs-d={full.d.join(",")}
          >
            <div className="st-dev st-dev--tpl" data-fs-frame="">
              <div className="st-dev__desk">
                <div className="st-dev__bar"><i /><i /><i /><span>{t(`tpl.ex.${k}.host`)}</span></div>
                <div className="st-dev__vp st-ex__vp">
                  {/* block 2: the whole page, toured as the other formats' samples are (sites-runtime: the address set and the
                      still sliced with theirs, playDev); the calculator: the first screen only */}
                  {compact ? (
                    <img className="st-ex__img" src={t(`img.tpl.${k}.d`)} width={1440} height={936} alt={t(`tpl.ex.${k}.alt`)} loading="lazy" decoding="async" />
                  ) : (
                    <img className="st-dev__img st-ex__still" width={900} height={Number(t(`img.tpl.${k}.dh`))} alt={t(`tpl.ex.${k}.alt`)} loading="lazy" decoding="async" data-src={t(`img.tpl.${k}.full`)} />
                  )}
                </div>
              </div>
              <div className="st-dev__phone">
                <div className="st-dev__vp st-ex__vp">
                  {compact ? (
                    <img className="st-ex__img" src={t(`img.tpl.${k}.m`)} width={450} height={950} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <img className="st-dev__img st-ex__still" width={300} height={Number(t(`img.tpl.${k}.mh`))} alt="" loading="lazy" decoding="async" data-src={t(`img.tpl.${k}.fullm`)} />
                  )}
                </div>
              </div>
            </div>
            <figcaption className="st-ex__cap">
              {/* (the client's name inside, <nt>, is never machine-translated: translate="no", 2 Dec 2026) */}
              <b className="st-ex__t">{t.rich(`tpl.ex.${k}.t`, { nt: (c) => <span translate="no">{c}</span> })}</b>
              <span className="st-ex__d">{t(`tpl.ex.${k}.d`)}</span>
              <a className="st-ex__open" href={t(`tpl.ex.${k}.url`)} target="_blank" rel="noopener" data-ex-open={k}>
                <span>{t("tpl.ex.open")}</span> <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> ({t("tpl.ex.newtab")})</span>
              </a>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/**
 * The whole-screen view of a client site (the owner, 3 Dec 2026): a native modal <dialog> (Esc closes it, the focus stays
 * inside), a browser's bar on top (the site's name and address, «Комп’ютер / Телефон» on a computer, «Відкрити сайт ↗»,
 * «Закрити») and the page itself under it, scrolled by the visitor: the phone's tiles on a phone, the computer's on a
 * computer, each tile loaded as it comes near. At the end, the live site. sites-runtime initFullView fills it; one for the
 * page, in the calculator's block (shown on every screen)
 */
export function FullView({ t }: { t: T }) {
  return (
    <dialog className="st-fs" id="st-fs" aria-labelledby="st-fs-t" data-fs="">
      <div className="st-fs__bar">
        <span className="st-fs__dots" aria-hidden="true"><i /><i /><i /></span>
        <h2 className="st-fs__t" id="st-fs-t">
          <span className="visually-hidden">{t("full.title")}: </span>
          <b data-fs-name="" translate="no" />
          <span className="st-fs__host" data-fs-host="" translate="no" />
        </h2>
        <div className="st-fs__view" role="group" aria-label={t("full.view")}>
          <button type="button" aria-pressed="true" data-fs-view="d">{t("full.desk")}</button>
          <button type="button" aria-pressed="false" data-fs-view="m">{t("full.phone")}</button>
        </div>
        <a className="st-fs__site" href="#" target="_blank" rel="noopener" data-fs-site="">
          <span>{t("tpl.ex.open")}</span> <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> ({t("tpl.ex.newtab")})</span>
        </a>
        <button className="st-fs__x" type="button" data-fs-close="">
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          <span>{t("full.close")}</span>
        </button>
      </div>
      <div className="st-fs__vp" data-fs-vp="" data-lenis-prevent="" tabIndex={-1}>
        <div className="st-fs__page" data-fs-page="" />
        <div className="st-fs__end">
          <p>{t("full.end")}</p>
          <a className="st-fs__site st-fs__site--end" href="#" target="_blank" rel="noopener" data-fs-site="">
            <span>{t("tpl.ex.open")}</span> <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> ({t("tpl.ex.newtab")})</span>
          </a>
        </div>
      </div>
    </dialog>
  );
}
