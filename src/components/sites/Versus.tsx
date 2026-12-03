import type { getTranslations } from "next-intl/server";
import { PRICING } from "@/components/sections/pricing/configurator/engine.js";
import { LANDING_PLUS, type SitesFacts } from "@/components/sites/facts";

type T = Awaited<ReturnType<typeof getTranslations<"sites">>>;

export const VS_FORMATS = ["template", "landing", "landingPlus", "corporate", "ecommerce"] as const;
export type VsFormat = (typeof VS_FORMATS)[number];

/** a format in the comparison: the page's own words (its rail, its panels, the calculator's payment lines) and the
 *  engine's sums and days; nothing said here that the page does not say already (the owner's rule on copy) */
const META: Record<VsFormat, { name: string; chip: string; vol: string; design: string; weeks: keyof SitesFacts; pay: "half" | "two" | "three"; edits: "tpl" | "own"; dlg: string }> = {
  template: { name: "f.tpl.t", chip: "vs.chip.tpl", vol: "f.tpl.b", design: "mini.d.tpl", weeks: "wTemplate", pay: "half", edits: "tpl", dlg: "dlg-template" },
  landing: { name: "f.landing.t", chip: "f.landing.t", vol: "f.landing.b", design: "mini.d.own", weeks: "wLanding", pay: "two", edits: "own", dlg: "dlg-landing" },
  landingPlus: { name: "f.plus.t", chip: "f.plus.t", vol: "f.plus.s", design: "mini.d.own", weeks: "wLandingPlus", pay: "two", edits: "own", dlg: "dlg-plus" },
  corporate: { name: "f.corp.t", chip: "f.corp.seg", vol: "f.corp.s2", design: "mini.d.own", weeks: "wCorporate", pay: "three", edits: "own", dlg: "dlg-corp" },
  ecommerce: { name: "f.shop.t", chip: "f.shop.t", vol: "f.shop.s", design: "mini.d.own", weeks: "wEcommerce", pay: "three", edits: "own", dlg: "dlg-shop" },
};
/** the full sums and the longest days, for the bars before the page's script draws them (it redraws them with the
 *  sale's sums while the sale is on) */
const SUM: Record<VsFormat, number> = { template: PRICING.formats.template.price, landing: PRICING.formats.landing.price, landingPlus: LANDING_PLUS.price, corporate: PRICING.formats.corporate.price, ecommerce: PRICING.formats.ecommerce.price };
const DAYS: Record<VsFormat, number> = {
  template: Math.round(PRICING.formats.template.weeks[1] * 7),
  landing: Math.round(PRICING.formats.landing.weeks[1] * 7),
  landingPlus: Math.round(LANDING_PLUS.weeks[1] * 7),
  corporate: Math.round(PRICING.formats.corporate.weeks[1] * 7),
  ecommerce: Math.round(PRICING.formats.ecommerce.weeks[1] * 7),
};
const MAX_SUM = Math.max(...Object.values(SUM));
const MAX_DAYS = Math.max(...Object.values(DAYS));
/** the rows under the two names, in the order a person weighs them */
const ROWS = ["vol", "design", "launch", "pay", "edits", "inc"] as const;
/** the pair shown first: the two the owner hears asked about most, «Лендінг Старт» and the $500 landing (3 Dec 2026:
 *  «человек просто не понимает, что такое шаблон и зачем он нужен») */
const FIRST = { a: "template", b: "landing" } as const;

/**
 * «Порівняння форматів» (the owner, 3 Dec 2026: «должно быть интерактивно: человек выбирает формат сам и сравнивается 1
 * формат с другим», after React Bits and 21st.dev): two columns, a format picked above each (all five, a pill that
 * glides to the one chosen), the names and sums large, then the rows: volume, design, launch with a bar on one scale of
 * days, the payments as a split bar, edits, the three main lines with the format's panel. A row where both say the same
 * reads quieter, and «Тільки відмінності» hides it. The sums are the rail's: the sale strikes them as there, «Лендінг
 * Старт» stays out of it. «Порахувати» sets the calculator below to that format (sites-runtime initVersus; GA4
 * format_select, source «versus»). It takes the place of the mini table of 2 Dec, on computers and tablets as it did
 * (block 2 is not shown on phones)
 */
export function Versus({ t, F, card }: { t: T; F: SitesFacts; card: Record<VsFormat, readonly string[]> }) {
  const payText = (k: "half" | "two" | "three") => t(`calc.pay.${k}`).replace(/^[^:]+:\s*/, "");
  // the split bar's parts are the line's own percentages («50 % на старті, 50 % після запуску»: 50 | 50), so the bar
  // always says what the calculator says (every format 50 / 50 since main's 3 Dec 2026 change)
  const split = (k: "half" | "two" | "three") => (t(`calc.pay.${k}`).match(/\d+(?=\s*%)/g) ?? []).map(Number);
  // every cell holds all five formats; the page's script shows the chosen one (a hidden one is not read out)
  const variants = (col: "a" | "b", draw: (f: VsFormat) => React.ReactNode) =>
    VS_FORMATS.map((f) => (
      <div className="st-vs__v" data-vs-f={f} key={f} hidden={f !== FIRST[col]}>
        {draw(f)}
      </div>
    ));
  const cell: Record<(typeof ROWS)[number], (f: VsFormat) => React.ReactNode> = {
    // (the $500 landing's «до 10 блоків» marked, as on its card: the owner, 2 Dec 2026)
    vol: (f) => (f === "landing" ? <span className="st-ul">{t(META[f].vol)}</span> : t(META[f].vol)),
    design: (f) => t(META[f].design),
    launch: (f) => <span data-fweeks={f}>{F[META[f].weeks]}</span>,
    pay: (f) => (
      <>
        <span className="st-vs__split" aria-hidden="true">
          {split(META[f].pay).map((p, i) => (
            <i key={i} style={{ flexGrow: p }}>{p}%</i>
          ))}
        </span>
        <span className="st-vs__pay">{payText(META[f].pay)}</span>
      </>
    ),
    edits: (f) => t(`vs.edits.${META[f].edits}`),
    inc: (f) => (
      <>
        <ul className="st-vs__inc">{card[f].map((k) => <li key={k}>{t(k)}</li>)}</ul>
        <button className="st-incall" type="button" aria-haspopup="dialog" aria-controls={META[f].dlg} data-open={META[f].dlg}>
          <span>{t("incAll")}</span>
          <i aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ico-plus" /></svg></i>
        </button>
      </>
    ),
  };
  const bar = (kind: "sum" | "days", col: "a" | "b") => {
    const f = FIRST[col];
    const w = kind === "sum" ? SUM[f] / MAX_SUM : DAYS[f] / MAX_DAYS;
    return (
      <span className={`st-vs__bar st-vs__bar--${kind}`} aria-hidden="true">
        <i data-vs-bar={kind} style={{ "--w": w.toFixed(3) } as React.CSSProperties} />
      </span>
    );
  };
  return (
    <div className="st-vs" data-vs="" data-clarity-unmask="true">
      <div className="st-vs__top">
        <p className="st-vs__k">{t("mini.k")}</p>
        <h3 className="st-vs__h" id="vs-title">{t("vs.title")}</h3>
      </div>
      <div className="st-vs__t" role="table" aria-labelledby="vs-title">
        <div className="st-vs__r st-vs__r--head" role="row">
          <div className="st-vs__l" role="columnheader">
            {/* the row's name, level with the pickers, as every row has one */}
            <span className="st-vs__lk">{t("mini.h.f")}</span>
            {/* only the rows where the two differ (a row that says the same in both reads quieter anyway) */}
            <label className="st-vs__only">
              <input type="checkbox" role="switch" data-vs-only="" />
              <span className="st-vs__sw" aria-hidden="true" />
              <span>{t("vs.only")}</span>
            </label>
          </div>
          {(["a", "b"] as const).map((col) => (
            <div className="st-vs__c st-vs__c--head" role="columnheader" data-vs-col={col} key={col}>
              <fieldset className="st-vs__pick" data-vs-pick={col}>
                <legend className="visually-hidden">{t(col === "a" ? "vs.a" : "vs.b")}</legend>
                {VS_FORMATS.map((f) => (
                  <label className="st-vs__chip" key={f}>
                    <input type="radio" name={`vs-${col}`} value={f} defaultChecked={f === FIRST[col]} />
                    <span>{t(META[f].chip)}</span>
                  </label>
                ))}
              </fieldset>
              {variants(col, (f) => (
                <>
                  <b className="st-vs__name">{t(META[f].name)}</b>
                  <p className="st-vs__price">
                    <span className="st-vs__from">{t("from")}</span> <b className="st-vs__sum" data-fprice={f}>{F[f]}</b>
                  </p>
                </>
              ))}
              {/* the sum against the dearest of the five (one scale for both), and how much more this one costs */}
              {bar("sum", col)}
              <span className="st-vs__delta" data-vs-delta={col} hidden />
            </div>
          ))}
          {/* the two swap places */}
          <button className="st-vs__swap" type="button" data-vs-swap="" aria-label={t("vs.swap")}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7.5h11.5M15 4l3.5 3.5L15 11M17 16.5H5.5M9 13l-3.5 3.5L9 20" /></svg>
          </button>
        </div>
        {ROWS.map((r) => (
          <div className="st-vs__r" role="row" data-vs-row={r} key={r}>
            <div className="st-vs__l" role="rowheader">
              <span>{t(`vs.r.${r}`)}</span>
              <em className="st-vs__same">{t("vs.same")}</em>
            </div>
            {(["a", "b"] as const).map((col) => (
              <div className="st-vs__c" role="cell" data-vs-col={col} key={col}>
                {variants(col, cell[r])}
                {r === "launch" ? bar("days", col) : null}
              </div>
            ))}
          </div>
        ))}
        <div className="st-vs__r st-vs__r--go" role="row">
          <div className="st-vs__l" role="rowheader"><span className="visually-hidden">{t("vs.r.go")}</span></div>
          {(["a", "b"] as const).map((col) => (
            <div className="st-vs__c st-vs__c--go" role="cell" data-vs-col={col} key={col}>
              <button className="st-vs__go" type="button" data-vs-go={col}>
                <span>{t("vs.go")}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4.5v15M6 13.5l6 6 6-6" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite" data-vs-live="" />
    </div>
  );
}
