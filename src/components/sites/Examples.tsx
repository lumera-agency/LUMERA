/* eslint-disable @next/next/no-img-element -- two fixed stills per example, lazy, each language its own */
import type { getTranslations } from "next-intl/server";

/** the two sites made for clients at the template's price (the owner, 1 Dec 2026: «airfrost тоже это один ценой сегмент
 *  за 200»): their first screens on a computer and a phone, captured once (WebP, each language its own), a caption,
 *  and the live site in a new tab. Volter first (the spec's example) */
export const EXAMPLES = ["volter", "airfrost"] as const;

type T = Awaited<ReturnType<typeof getTranslations<"sites">>>;
/**
 * The «Шаблон» stage's right side: one example at a time in the stage's own computer-and-phone frame (sites.css .st-dev),
 * a switch between the two (sites-runtime initExamples; without scripts the first stays), the caption, «Відкрити сайт ↗».
 * Real sites, so no «Приклад · дані умовні» chip: the frame's bar carries the address. The pictures load only once the
 * stage is shown (lazy, the stage is hidden until its tab is chosen)
 */
export function Examples({ t, compact = false }: { t: T; compact?: boolean }) {
  return (
    <div className={compact ? "st-ex st-ex--calc" : "st-stage__art st-ex"} data-ex="" data-scene={compact ? undefined : "stage-tpl"}>
      {/* the switch first: which site the frame shows (the same one in block 2 and in the calculator) */}
      <div className="st-ex__sw" role="group" aria-label={t("tpl.ex.label")}>
        {EXAMPLES.map((k, i) => (
          <button className="st-ex__b" type="button" aria-pressed={i === 0 ? "true" : "false"} data-ex-show={k} key={k} translate="no">{t(`tpl.ex.${k}.n`)}</button>
        ))}
      </div>
      {EXAMPLES.map((k, i) => (
        <figure className="st-ex__item" data-ex-item={k} key={k} hidden={i > 0}>
          <div className="st-dev st-dev--tpl">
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
      ))}
    </div>
  );
}
