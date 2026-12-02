import type { getTranslations } from "next-intl/server";
import { Ask, type AskText } from "@/components/sites/Ask";
import type { SitesFacts } from "@/components/sites/facts";

type T = Awaited<ReturnType<typeof getTranslations<"sites">>>;
type From = "template" | "landing";

/** the eight rows of «Шаблон чи свій дизайн», in the owner's order (his spec, 1 Dec 2026) */
const ROWS = ["price", "design", "blocks", "texts", "extra", "edits", "launch", "pay"] as const;

/**
 * The link under a stage's own actions that opens the table: «Чим відрізняється від Лендінгу?» on «Шаблон»,
 * «Чим відрізняється від шаблону?» on «Лендінг» (sites-runtime initCompare; compare_open {from})
 */
export function CompareOpen({ t, from }: { t: T; from: From }) {
  return (
    <button className="st-cmp__open" type="button" aria-expanded="false" aria-controls={`cmp-${from}`} data-cmp-open={from}>
      <span>{t(from === "template" ? "cmp.open.tpl" : "cmp.open.landing")}</span>
      <i aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ico-plus" /></svg></i>
    </button>
  );
}

/**
 * «Шаблон чи свій дизайн» (the owner's spec, 1 Dec 2026, stage 2): a two-column table inside the stage that opened it,
 * across the stage's width, no section of its own; on a phone each row's name goes above its two cells (sites.css). Under
 * it the $200 credit and two ways to ask, each one field (components/sites/Ask, form «compare»), the format in
 * `package`: «Хочу шаблон» → template, «Хочу свій дизайн» → landing. The stage's own format is the filled button.
 * The sums and the days are the page's facts, so they follow the price engine
 */
export function Compare({ t, F, locale, from }: { t: T; F: SitesFacts; locale: string; from: From }) {
  const id = `cmp-${from}`;
  const text = (btn: string): AskText => ({ btn, label: t("hg.ask.l"), send: t("hg.ask.send"), err: t("hg.ask.err"), fail: t("x.form.fail._"), done: t("hg.ask.done"), note: t("tpl.ask.note") });
  const tpl = t("cmp.h.tpl");
  const own = t("cmp.h.own");
  return (
    <div className="st-cmp" id={id} data-cmp={from} hidden>
      {/* (explicit roles: on a phone the rows are laid out as grids, and a table set to other displays loses its
          meaning in some screen readers) */}
      <table className="st-cmp__t" role="table">
        <caption className="st-cmp__cap">{t("cmp.title")}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <td role="cell" />
            <th scope="col" role="columnheader" className={from === "template" ? "is-here" : undefined}>{tpl}</th>
            <th scope="col" role="columnheader" className={from === "landing" ? "is-here" : undefined}>{own}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {ROWS.map((r) => (
            <tr key={r} role="row">
              <th scope="row" role="rowheader">{t(`cmp.r.${r}.k`)}</th>
              <td role="cell" data-col={tpl}>{t(`cmp.r.${r}.tpl`, F)}</td>
              {/* in the sale (2–8 Dec 2026) the landing's «від $500» is struck as everywhere on the page; the template's
                  $200 is out of it (the owner, 2 Dec 2026) */}
              <td role="cell" data-col={own} data-promo-price={r === "price" ? "formats" : undefined}>{t(`cmp.r.${r}.own`, F)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="st-cmp__credit">{t("f.tpl.credit", { template: F.template })}</p>
      <div className="st-cmp__acts">
        <Ask id={`${id}-t`} form="compare" pkg="template" locale={locale} variant={from === "template" ? "primary" : "line"} text={text(t("cmp.want.tpl"))} />
        <Ask id={`${id}-l`} form="compare" pkg="landing" locale={locale} variant={from === "landing" ? "primary" : "line"} text={text(t("cmp.want.own"))} />
      </div>
    </div>
  );
}
