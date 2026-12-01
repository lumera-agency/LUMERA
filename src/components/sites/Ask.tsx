import { ArrowIcon } from "@/components/ui/icons/ArrowIcon";

/** The words of one {@link Ask}: the pill, the field, its send button, the two errors, the thanks, an optional line */
export type AskText = { btn: string; label: string; send: string; err: string; fail: string; done: string; note?: string };

/**
 * The sites page's one-field request: a pill that opens in place into one field, a phone or a Telegram name, and a
 * round send button (sites-hero.css .st-ask; sites-runtime initAsk). The first screen's «Отримати ціну й терміни» (the
 * owner, 30 Nov 2026) and the «Шаблон» format's «Хочу сайт на шаблоні» (1 Dec 2026) are the same form, each with its
 * own name for the studio's chat and Google Analytics (api/lead form, ecloTrackLead) and, for a format, its package.
 * `id` prefixes the ids the field and its error refer to by (the first screen's stay st-ask-row, st-ask-in, st-ask-err).
 * Without scripts the pill does nothing: the page's other ways to write stay.
 */
export function Ask({ id, form, pkg, locale, text, className, variant = "primary", open = false }: { id: string; form: string; pkg?: string; locale: string; text: AskText; className?: string; variant?: "primary" | "line"; open?: boolean }) {
  // (open: the field shows from the start, no pill to press first; «Як працюємо», the owner, 1 Dec 2026)
  const cls = ["st-ask", open ? "is-open" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <form className={cls} data-ask={form} data-endpoint="/api/lead" data-clarity-mask="true" noValidate aria-label={text.btn}>
      <input type="hidden" name="lang" defaultValue={locale} />
      <input type="hidden" name="task" defaultValue="Сайт" />
      <input type="hidden" name="form" defaultValue={form} />
      {pkg ? <input type="hidden" name="package" defaultValue={pkg} /> : null}
      {/* a field people never see or reach: a bot that fills it in is ignored by /api/lead */}
      <div className="lead-form__hp" aria-hidden="true">
        <label>
          Fax <input type="text" name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {/* (a second way to ask beside a filled one is the outlined button: «Шаблон чи свій дизайн») */}
      <button className={`btn ${variant === "line" ? "btn--line" : "btn--primary"} st-ask__open`} type="button" aria-expanded={open ? "true" : "false"} aria-controls={`${id}-row`} data-ask-open="">
        <span className="btn__label">{text.btn}</span>
        <ArrowIcon />
      </button>
      <div className="st-ask__row" id={`${id}-row`}>
        <label className="visually-hidden" htmlFor={`${id}-in`}>{text.label}</label>
        <input className="st-ask__in" id={`${id}-in`} name="contact" type="text" autoComplete="tel" placeholder={text.label} aria-describedby={text.note ? `${id}-err ${id}-note` : `${id}-err`} maxLength={64} />
        <button className="st-ask__go" type="submit" aria-label={text.send} title={text.send}>
          <ArrowIcon />
        </button>
      </div>
      {text.note ? <p className="st-ask__note" id={`${id}-note`}>{text.note}</p> : null}
      <p className="st-ask__err" id={`${id}-err`} hidden>{text.err}</p>
      <p className="st-ask__err" data-ask-fail="" role="alert" tabIndex={-1} hidden>{text.fail}</p>
      <p className="st-ask__done" data-ask-done="" tabIndex={-1} hidden>
        <span className="check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" /></svg></span>
        <span>{text.done}</span>
      </p>
    </form>
  );
}
