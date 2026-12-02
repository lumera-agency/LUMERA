import { getLocale, getTranslations } from "next-intl/server";
import { aiRich as R } from "@/components/ai/rich";
import type { SitesFacts } from "@/components/sites/facts";
import { Ask } from "@/components/sites/Ask";

/** the three steps, in order: the call, the layout, the launch (the launch's days are the engine's, the landing's) */
const STEPS = ["1", "2", "3"] as const;

/**
 * 5 · Як працюємо (ivory), one line (the owner, 1 Dec 2026, after a day of Clarity recordings: two of the three who
 * scrolled past the first screen stopped at the five-stage «Корінці»; «сжать до одной строки из трёх шагов … и поставить
 * под ней поле»): «30 хвилин розмова → 24 години макет → 3 дні запуск», the landing's terms (said under the line), and
 * right under it one field, already open (components/sites/Ask, form «how»). After the questions since the same day.
 *
 * Two places (the owner, 2 Dec 2026: «на моб версии убрать блок 2, вместо этого идет после hero блок как работаем и
 * потом калькулятор сразу, а на десктопе оставляем»): `desk`, #how, after the questions, on computers; `phone`, #how-m,
 * right after the first screen, on phones, where block 2 is not shown (sites.css). Each is the other's twin for links
 * to it (data-twin, lib/scroll); the phone's says the calculator is below it, and it is block 2 there
 */
export async function SitesHow({ facts: F, place = "desk" }: { facts: SitesFacts; place?: "desk" | "phone" }) {
  const t = await getTranslations("sites");
  const locale = await getLocale();
  const phone = place === "phone";
  const id = phone ? "how-m" : "how";
  return (
    <section className={`section section--ivory ai-sec st-how2 st-how2--${place}`} id={id} aria-labelledby={`${id}-title`} data-twin={phone ? "how" : "how-m"}>
      <div className="container">
        <header className="s-head">
          <p className="s-head__meta"><span className="s-head__index">{phone ? "2" : "5"}</span><span>{t("nav.how")}</span></p>
          <h2 data-split="" className="s-head__title" id={`${id}-title`}><span className="tone">{t.rich("how2.title", R)}</span></h2>
        </header>
        <ol className="st-steps3">
          {STEPS.map((k) => (
            <li className="st-steps3__s" key={k}>
              <b className="st-steps3__n">{t(`how2.s.${k}.n`, F)}</b>
              <span className="st-steps3__c">{t(`how2.s.${k}.c`)}</span>
            </li>
          ))}
        </ol>
        <p className="st-steps3__note">{t(phone ? "how2.noteM" : "how2.note")}</p>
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
