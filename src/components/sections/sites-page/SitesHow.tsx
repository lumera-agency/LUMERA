import { Fragment } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { aiRich as R } from "@/components/ai/rich";
import type { SitesFacts } from "@/components/sites/facts";
import { Ask } from "@/components/sites/Ask";

/** the three steps, in order: the call, the layout, the launch (the launch's days are the engine's, the landing's) */
const STEPS = ["1", "2", "3"] as const;
/** the other formats' launch, under the phone's path (the engine's days, as the rail and the calculator say them) */
const OTHER = [
  { f: "template", name: "f.tpl.t", weeks: "wTemplate" },
  { f: "landingPlus", name: "f.plus.t", weeks: "wLandingPlus" },
  { f: "corporate", name: "f.corp.t", weeks: "wCorporate" },
  { f: "ecommerce", name: "f.shop.t", weeks: "wEcommerce" },
] as const;

/**
 * 5 · Як працюємо (ivory), one line (the owner, 1 Dec 2026, after a day of Clarity recordings: two of the three who
 * scrolled past the first screen stopped at the five-stage «Корінці»; «сжать до одной строки из трёх шагов … и поставить
 * под ней поле»): «30 хвилин розмова → 24 години макет → 3 дні запуск», the landing's terms (said under the line), and
 * right under it one field, already open (components/sites/Ask, form «how»). After the questions since the same day.
 *
 * Two places (the owner, 2 Dec 2026: «на моб версии убрать блок 2, вместо этого идет после hero блок как работаем и
 * потом калькулятор сразу, а на десктопе оставляем»): `desk`, #how, after the questions, on computers; `phone`, #how-m,
 * right after the first screen, on phones, where block 2 is not shown (sites.css). Each is the other's twin for links
 * to it (data-twin, lib/scroll); it is block 2 on a phone.
 *
 * The phone's (the owner, 3 Dec 2026: «блок 2 на моб очень слабо сделан… доработать по дизайну и сделать получше
 * решение», React Bits / 21st.dev): the three steps as a path down a white card, each its time large, its name and what
 * happens in it (the page's own words: the old «Як працюємо» intro, the landing's list); the line fills and each step
 * lights as the page passes it (sites-runtime initPath). Under it the other formats' launch, so nobody has to look it
 * up elsewhere, then the field
 */
export async function SitesHow({ facts: F, place = "desk" }: { facts: SitesFacts; place?: "desk" | "phone" }) {
  const t = await getTranslations("sites");
  const locale = await getLocale();
  const phone = place === "phone";
  const id = phone ? "how-m" : "how";
  /* how it is paid (the owner, 8 Dec 2026: «добавь еще оплата на ФОП… доверие больше поднимет»), an invoice mark and two
     lines, the split as the questions and the calculator say it: the phone's card ends with it, the computer's line
     has it under the landing's terms, just above the field */
  const pay = (
    <p className="st-pay">
      <svg className="st-pay__i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h8.5L18 7v13.5H6z" /><path d="M14.5 3.5V7H18M9 11h6M9 14.5h6M9 18h3.5" /></svg>
      <span className="st-pay__x">
        <b>{t("how2.pay.t")}</b>
        {/* (the split breaks only after «:» or «,», never inside «50 % на старті») */}
        <span className="st-pay__d">{t("how2.pay.d").split(/(?<=[:,]) /).map((u, i) => <Fragment key={i}>{i ? " " : ""}<span className="st-pay__u">{u}</span></Fragment>)}</span>
      </span>
    </p>
  );
  return (
    <section className={`section section--ivory ai-sec st-how2 st-how2--${place}`} id={id} aria-labelledby={`${id}-title`} data-twin={phone ? "how" : "how-m"}>
      <div className="container">
        <header className="s-head">
          <p className="s-head__meta"><span className="s-head__index">{phone ? "2" : "5"}</span><span>{t("nav.how")}</span></p>
          <h2 data-split="" className="s-head__title" id={`${id}-title`}><span className="tone">{t.rich("how2.title", R)}</span></h2>
        </header>
        {phone ? (
          <>
            <div className="st-path" data-path="">
              <p className="st-path__k">{t("how3.k")}</p>
              <ol className="st-path__list">
                {STEPS.map((k) => (
                  <li className="st-path__s" key={k} data-path-step="">
                    <span className="st-path__dot" aria-hidden="true" />
                    <span className="st-path__i" aria-hidden="true">0{k}</span>
                    <b className="st-path__n" data-path-n="">{t(`how2.s.${k}.n`, F)}</b>
                    <span className="st-path__c">{t(`how2.s.${k}.c`)}</span>
                    <span className="st-path__d">{t(`how3.${k}`)}</span>
                  </li>
                ))}
              </ol>
              {pay}
            </div>
            <div className="st-path__other">
              <p className="st-path__ok">{t("how3.other")}</p>
              <ul>
                {OTHER.map((o) => (
                  <li key={o.f}>
                    <span>{t(o.name)}</span>
                    <b data-fweeks={o.f}>{F[o.weeks]}</b>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <>
            <ol className="st-steps3">
              {STEPS.map((k) => (
                <li className="st-steps3__s" key={k}>
                  <b className="st-steps3__n">{t(`how2.s.${k}.n`, F)}</b>
                  <span className="st-steps3__c">{t(`how2.s.${k}.c`)}</span>
                </li>
              ))}
            </ol>
            <p className="st-steps3__note">{t("how2.note")}</p>
            {pay}
          </>
        )}
        <Ask
          id={`${id}-ask`}
          form="how"
          locale={locale}
          open
          className="st-ask--ivory"
          text={{ btn: t("how2.btn"), label: t("hg.ask.l"), send: t("hg.ask.send"), err: t("hg.ask.err"), fail: t("x.form.fail._"), done: t("how2.done"), note: t("how2.ask") }}
        />
      </div>
    </section>
  );
}
