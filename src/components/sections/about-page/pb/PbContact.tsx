import { getLocale, getTranslations } from "next-intl/server";
import { ContactClient } from "@/components/sections/contact/ContactClient";
import { ArrowIcon } from "@/components/ui/icons/ArrowIcon";
import { PhoneIcon, TelegramIcon, ViberIcon } from "@/components/layout/site-nav/Contacts";
import { getSiteNav } from "@/content/site-nav";
import { aiRich as R } from "@/components/ai/rich";
import { aiHref } from "@/components/ai/links";
import { FormMore } from "@/components/ai/FormMore";
import { telegramHref } from "@/config/contacts";
import "@/components/sections/contact/contact.css";

/** The task chips of the main page's form, with the values /api/lead receives (as AboutContact has them) */
const TASKS = ["Новий сайт", "Оновлення сайту", "Реклама", "Аналітика", "Автоматизація", "Ще не знаю"] as const;

/** a step's tick on the slip (in place of the numerals: no numbers on the page) */
const TICK = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 12.5 4 4L18 8" /></svg>
);

/**
 * Variant B, 4 · Заявка: B's own copy of AboutContact, the same form (its ids, lead-form.js through
 * ContactClient, /api/lead, the honeypot, the plan from the calculator, the done state), in the reading order head →
 * form → what happens next and the direct contacts, so the focus order is the order on the screen on every width.
 * Wide screens: the head, the slip «Що буде далі» (dark paper with the receipt's torn foot, a tick on each step) and the
 * contacts card (a business card: the phones, Telegram, Viber; config/contacts through getSiteNav, as the header and
 * footer have them) on the left, both straight, the form on the right. The page's one lime button: «Надіслати заявку».
 */
export async function PbContact({ index }: { index: number }) {
  const t = await getTranslations();
  const a = await getTranslations("about");
  const locale = await getLocale();
  const nav = await getSiteNav(locale);
  const steps = [
    { b: t("contact.next.b.1"), s: t("contact.next.span.1") },
    { b: a("pb.next2"), s: t("contact.next.span.2") },
    { b: t("contact.next.b.3"), s: t("contact.next.span.3") },
  ];
  return (
    <section className="section section--contact about-lead pb-lead" id="contact" aria-labelledby="contact-title">
      <div className="container pb-c">
        <div className="pb-lead__grid">
          <header className="s-head s-head--side pb-lead__head">
            <p className="s-head__meta s-head__meta--hatch">
              <span className="s-head__index">{index}</span>
              <span>{a("lead.meta")}</span>
            </p>
            <h2 className="s-head__title s-head__title--stone" id="contact-title" data-split="">
              <span className="tone tone--key">{t.rich("contact.title", R)}</span>
            </h2>
          </header>

          {/* /api/lead forwards leads to the channel set in the host's environment variables, never in this code */}
          <form className="lead-form card pb-lead__form" data-in="" data-lead-form="" method="post" action="#contact" data-endpoint="/api/lead" noValidate aria-labelledby="contact-title">
            <input type="hidden" name="lang" defaultValue="uk" data-form-lang="" />
            {/* a field people never see or reach: a bot that fills it in is ignored by /api/lead */}
            <div className="lead-form__hp" aria-hidden="true">
              <label>
                Fax <input type="text" name="fax" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="lead-form__errors" data-form-errors="" tabIndex={-1} hidden>
              <p>{t("contact.lead-form.errors.p")}</p>
              <ul></ul>
            </div>
            <div className="lead-form__plan" data-form-plan="" hidden>
              <span>{t("contact.lead-form.plan.span")}</span>
              <b data-form-plan-name=""></b>
              <button type="button" className="lead-form__plan-x" data-form-plan-clear="" aria-label={t("contact.lead-form.plan-x.label")}>
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
              </button>
              <input type="hidden" name="package" data-form-plan-input="" />
              <p className="lead-form__plan-items" data-form-plan-items=""></p>
              <input type="hidden" name="details" data-form-plan-details="" />
            </div>
            <div className="field">
              <label htmlFor="f-contact">{t("contact.field.label.2")}</label>
              <input id="f-contact" name="contact" type="text" autoComplete="tel" placeholder={t("contact.field.ph")} required aria-describedby="f-contact-hint f-contact-err" />
              <p className="field__hint" id="f-contact-hint">{t("contact.field.hint")}</p>
              <p className="field__err" id="f-contact-err" hidden>{t("contact.field.err.2")}</p>
            </div>
            {/* (the owner, 30 Nov 2026: one field asked for, the way to answer; the name is optional, under it) */}
            <div className="field">
              <label htmlFor="f-name">
                <span>{t("contact.field.label.1")}</span> <span className="field__opt">{t("contact.field.opt")}</span>
              </label>
              <input id="f-name" name="name" type="text" autoComplete="name" />
            </div>
            {/* the rest is optional and folded (the owner, 30 Nov 2026: only a way to answer is asked for) */}
            <FormMore label={t("contact.more")} opt={t("contact.field.opt")}>
            <fieldset className="field field--chips">
              <legend>
                <span>{t("contact.field.legend")}</span> <span className="field__opt">{t("contact.field.opt")}</span>
              </legend>
              <div className="chips">
                {TASKS.map((value, i) => (
                  <label className="chip" key={value}>
                    <input id={i === 0 ? "f-task" : undefined} type="radio" name="task" value={value} />
                    <span>{t(`contact.chip.span.${i + 1}`)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="f-note">
                <span>{t("contact.field.span.2")}</span> <span className="field__opt">{t("contact.field.opt")}</span>
              </label>
              <textarea id="f-note" name="note" rows={3} placeholder={t("contact.field.textarea.placeholder")}></textarea>
            </div>
            </FormMore>
            <div className="lead-form__foot">
              {/* the request, or Telegram straight away: two equal buttons (the owner, 30 Nov 2026) */}
              <div className="lead-form__acts">
                <button className="btn btn--primary" type="submit" data-form-submit="">
                  <span className="btn__label">{t("contact.btn.label")}</span>
                  <ArrowIcon />
                </button>
                <a className="btn btn--line lead-form__tg" href={telegramHref()} target="_blank" rel="noopener">
                  <span className="btn__label">{t("nav.contacts.telegram")}</span>
                  <TelegramIcon />
                </a>
              </div>
              {/* the main page's note, with who sees the request and the privacy policy (about.pb.data) */}
              <p className="lead-form__note">
                {a.rich("pb.data", { privacy: (chunks) => <a className="link" href={aiHref(locale, "/polityka-konfidentsiinosti")}>{chunks}</a> })}
              </p>
              <p className="lead-form__fail" data-form-fail="" role="alert" tabIndex={-1} hidden>{t("contact.lead-form.fail")}</p>
              <p className="lead-form__fail" data-form-fail-server="" role="alert" tabIndex={-1} hidden>{t("contact.lead-form.fail-server")}</p>
            </div>
            <div className="lead-form__done" data-form-done="" hidden tabIndex={-1}>
              <span className="check check--lg" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" /></svg></span>
              <p className="lead-form__done-title">{t("contact.lead-form.done-title")}</p>
              <p>{t("contact.lead-form.done.p")}</p>
            </div>
          </form>

          <div className="pb-lead__aside">
            {/* what happens after the request: the main page's three steps, on a slip (no numerals) */}
            <div className="pb-next" data-in="">
              <p className="pb-next__k" id="pb-next-k">{t("contact.next.label")}</p>
              <ol className="pb-next__list" aria-labelledby="pb-next-k">
                {steps.map(({ b, s }) => (
                  <li key={b}>
                    <span className="pb-next__ok">{TICK}</span>
                    <div>
                      <b>{b}</b>
                      <span>{s}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            {/* the direct ways, on a business card: the phones to call, Telegram, Viber */}
            <div className="pb-card" data-in="">
              <p className="pb-card__k">{t("footer.map.contacts")}</p>
              <ul className="pb-card__tel">
                {nav.contacts.phones.map((p) => (
                  <li key={p.href}>
                    <a href={p.href} aria-label={`${nav.labels.call}: ${p.text}`}>
                      <PhoneIcon />
                      <span>{p.text}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="pb-card__chats">
                <a href={nav.contacts.telegram} target="_blank" rel="noopener" aria-label={nav.labels.telegram}>
                  <TelegramIcon />
                  <span>Telegram</span>
                </a>
                <a href={nav.contacts.viber} aria-label={nav.labels.viber}>
                  <ViberIcon />
                  <span>Viber</span>
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
      <ContactClient />
    </section>
  );
}
