import { getTranslations } from "next-intl/server";
import { aiRich as R } from "@/components/ai/rich";

/** the four doubts, in the order a visitor from an ad has them: the price, the time, the money paid, the result */
const ROWS = ["1", "2", "3", "4"] as const;

/**
 * «Перед замовленням», a band right after the first screen, before block 2 (on phones before «Як працюємо»), with no
 * number of its own (the owner, 8 Dec 2026: the page's offer rewritten as PAS, problem → what it costs → the answer).
 * The title names the doubts, the line under it what they cost (the site is put off while people order from those
 * already in Google), and each row answers one doubt with facts the page already states: the prices and the contract
 * (FAQ 1), the 30 minutes and the texts (FAQ 3), the 50/50 payment and the approved layout (FAQ 13, «Що входить у
 * дизайн»), the leads in Telegram and the accounts in the client's name (the form's «Що ви отримуєте»). The line under
 * them is FAQ 10's reason for the prices. Being the first block under the first screen, it is the one that slides over
 * it (ai.css: .section:first-of-type) and that the first screen's effects watch (hero-cover: #sumnivy first).
 */
export async function SitesFears() {
  const t = await getTranslations("sites");
  return (
    <section className="section ai-sec st-fears" id="sumnivy" aria-labelledby="sumnivy-title">
      <div className="container st-fears__in">
        <header className="st-fears__head">
          <p className="st-fears__k">{t("fears.k")}</p>
          <h2 className="st-fears__t" id="sumnivy-title">{t.rich("fears.title", R)}</h2>
          <p className="st-fears__a">{t("fears.a")}</p>
        </header>
        <div className="st-fears__body">
          <ol className="st-fears__list" aria-label={t("fears.list")}>
            {ROWS.map((k) => (
              <li className="st-fears__row" key={k}>
                <span className="st-fears__i" aria-hidden="true">0{k}</span>
                <p className="st-fears__q">{t(`fears.${k}.q`)}</p>
                <p className="st-fears__s">{t(`fears.${k}.s`)}</p>
              </li>
            ))}
          </ol>
          <div className="st-fears__foot">
            <p className="st-fears__why">{t("fears.why")}</p>
            <a className="st-ghost st-fears__go" href="#kalkuliator">
              <span>{t("count")}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4.5v15M6 13.5l6 6 6-6" /></svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
