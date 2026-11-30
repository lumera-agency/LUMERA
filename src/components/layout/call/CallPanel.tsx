"use client";
/*
 * The window a phone number opens on a computer (the owner, 30 Nov 2026). A visitor clicked the number on a computer,
 * nothing happened, and he went on to the cases: a call that never came. A «tel:» link has nowhere to go on most
 * computers. So there a click on any of the studio's numbers opens this window beside it: the header's card, the
 * footer, the contacts page, the about and AI pages' contacts, the privacy page.
 * - The number clicked, large, with «Скопіювати»; the other number under it.
 * - «Передзвоніть мені»: one field. The lead goes to the studio's chat as the forms' do (api/lead, form «callback»).
 * - Telegram and Viber.
 * - The call itself, for a computer that makes calls (a Mac with an iPhone, Windows' Phone Link).
 * Phones and tablets (no fine pointer) call as before. The window is a native popover: it sits over everything, a click
 * outside or Esc closes it, and the focus goes back to where the number was.
 */
import { useEffect, useRef, useState } from "react";
import { useSiteNav } from "../site-nav/SiteNavProvider";
import { PhoneIcon, TelegramIcon, ViberIcon } from "../site-nav/Contacts";
import "./call.css";

/** a computer: a mouse or a trackpad is the main pointer */
const DESK = "(hover: hover) and (pointer: fine)";
const GAP = 10;
const EDGE = 12;
const digits = (v: string) => v.replace(/\D/g, "");

declare global {
  interface Window {
    ecloTrackLead?: (form?: string) => void;
  }
}

export function CallPanel() {
  const nav = useSiteNav();
  const L = nav.labels;
  const P = L.panel;
  const phones = nav.contacts.phones;
  const pop = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const [first, setFirst] = useState(0);
  const [copied, setCopied] = useState(-1);
  const [state, setState] = useState<"idle" | "bad" | "sending" | "done" | "error">("idle");
  const order = [first, ...phones.map((_, i) => i).filter((i) => i !== first)];

  useEffect(() => {
    const el = pop.current;
    if (!el || typeof el.showPopover !== "function") return; // an old browser: the numbers call as before
    const desk = matchMedia(DESK);
    let raf = 0;

    // beside its number, never over it: under it; over it when the screen ends first; at its side when neither fits (a
    // number mid-screen); always inside the screen
    const place = () => {
      const a = anchor.current;
      if (!a || !el.matches(":popover-open")) return;
      const r = a.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return void el.hidePopover(); // its number scrolled away
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const clampX = (x: number) => Math.max(EDGE, Math.min(x, innerWidth - w - EDGE));
      const clampY = (y: number) => Math.max(EDGE, Math.min(y, innerHeight - h - EDGE));
      let top = r.bottom + GAP;
      let left = clampX(r.left + r.width / 2 - w / 2);
      if (top + h > innerHeight - EDGE) {
        if (r.top - GAP - h >= EDGE) top = r.top - GAP - h;
        else if (r.right + GAP + w <= innerWidth - EDGE) [top, left] = [clampY(r.top + r.height / 2 - h / 2), r.right + GAP];
        else if (r.left - GAP - w >= EDGE) [top, left] = [clampY(r.top + r.height / 2 - h / 2), r.left - GAP - w];
        else top = clampY(top);
      }
      el.style.top = `${Math.round(top)}px`;
      el.style.left = `${Math.round(left)}px`;
    };
    const onMove = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };

    const onClick = (e: MouseEvent) => {
      if (!desk.matches || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target;
      const a = t instanceof Element ? t.closest<HTMLAnchorElement>('a[href^="tel:"]') : null;
      if (!a || el.contains(a)) return; // (the window's own «call from this computer» calls)
      const i = phones.findIndex((p) => p.href === a.getAttribute("href"));
      if (i < 0) return; // a number that is not the studio's
      e.preventDefault();
      setFirst(i);
      setCopied(-1);
      setState((s) => (s === "done" || s === "sending" ? s : "idle"));
      // from the header's card: the card goes (Contacts listens), the window stands under the phone button
      const pill = a.closest(".contacts__card")?.closest(".contacts");
      anchor.current = pill?.querySelector<HTMLElement>('[aria-controls="contacts-card"]') ?? a;
      if (pill) window.dispatchEvent(new Event("eclo:call"));
      if (!el.matches(":popover-open")) el.showPopover();
      place();
      requestAnimationFrame(() => {
        place();
        el.querySelector<HTMLElement>(".call__copy")?.focus({ preventScroll: true });
      });
    };

    // closed: the focus goes back to where the number was (unless the visitor has clicked somewhere else)
    const onToggle = (e: Event) => {
      if ((e as Event & { newState?: string }).newState !== "closed") return;
      const f = document.activeElement;
      if (!f || f === document.body || el.contains(f)) anchor.current?.focus({ preventScroll: true });
    };

    document.addEventListener("click", onClick);
    el.addEventListener("toggle", onToggle);
    addEventListener("scroll", onMove, { passive: true, capture: true });
    addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("click", onClick);
      el.removeEventListener("toggle", onToggle);
      removeEventListener("scroll", onMove, { capture: true });
      removeEventListener("resize", onMove);
      cancelAnimationFrame(raf);
    };
  }, [phones]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (i: number) => {
    try {
      await navigator.clipboard.writeText(phones[i].href.replace(/^tel:/, ""));
    } catch {
      // no clipboard: the number is selected, for the keyboard's copy
      const v = pop.current?.querySelectorAll(".call__v")[order.indexOf(i)];
      if (v) getSelection()?.selectAllChildren(v);
      return;
    }
    setCopied(i);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(-1), 2200);
  };

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    if (digits(field.current?.value ?? "").length < 9) {
      setState("bad");
      field.current?.focus();
      return;
    }
    setState("sending");
    const data = Object.fromEntries(new FormData(form));
    const stop = new AbortController();
    const wait = setTimeout(() => stop.abort(), 15000);
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, form: "callback", lang: document.documentElement.lang === "ru" ? "ru" : "uk", page: location.href, sentAt: new Date().toISOString() }),
        signal: stop.signal,
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      // a lead the server took counts in Google Analytics (production only); a bot's (the hidden fax filled) nowhere
      if (!data.fax) window.ecloTrackLead?.("callback");
      setState("done");
    } catch {
      setState("error");
    } finally {
      clearTimeout(wait);
    }
  };

  return (
    <div ref={pop} className="call" id="call-panel" popover="auto" role="dialog" aria-labelledby="call-k">
      <div className="call__head">
        <p className="call__k" id="call-k">{P.k}</p>
        <button className="call__x" type="button" popoverTarget="call-panel" popoverTargetAction="hide" aria-label={L.close} title={L.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
        </button>
      </div>

      <ul className="call__nums">
        {order.map((i, j) => (
          <li className={j === 0 ? "call__num is-main" : "call__num"} key={phones[i].href}>
            <span className="call__v">{phones[i].text}</span>
            <button className={copied === i ? "call__copy is-done" : "call__copy"} type="button" onClick={() => copy(i)} aria-label={`${P.copy}: ${phones[i].text}`}>
              <svg className="call__copy-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
                <path d="M15.5 5.5v-.25A1.75 1.75 0 0 0 13.75 3.5h-8.5A1.75 1.75 0 0 0 3.5 5.25v8.5c0 .97.78 1.75 1.75 1.75h.25" />
              </svg>
              <svg className="call__copy-ok" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
              {j === 0 && <span className="call__copy-t" aria-hidden="true">{copied === i ? P.copied : P.copy}</span>}
            </button>
          </li>
        ))}
      </ul>
      <span className="visually-hidden" role="status">{copied >= 0 ? P.copied : ""}</span>

      <form className="call__back" onSubmit={send} noValidate data-clarity-mask="true">
        {state !== "done" && <label className="call__bk" htmlFor="call-back">{P.backK}</label>}
        {state === "done" ? (
          <p className="call__done" role="status">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
            {P.backDone}
          </p>
        ) : (
          <>
            <div className="call__row">
              <input
                ref={field}
                className="call__in"
                id="call-back"
                name="contact"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+380"
                maxLength={24}
                aria-invalid={state === "bad" ? true : undefined}
                aria-describedby={state === "bad" || state === "error" ? "call-err call-note" : "call-note"}
                onInput={() => state === "bad" && setState("idle")}
              />
              <button className="call__send" type="submit" aria-busy={state === "sending" ? true : undefined} disabled={state === "sending"}>
                {P.backSend}
              </button>
            </div>
            {/* a field people never see: a bot that fills it is thanked and ignored (api/lead) */}
            <input className="call__fax" name="fax" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {(state === "bad" || state === "error") && (
              <p className="call__err" id="call-err" role="alert">{state === "bad" ? P.backBad : P.backErr}</p>
            )}
          </>
        )}
        <p className="call__note" id="call-note">{P.backNote}</p>
      </form>

      <div className="call__chats">
        <a href={nav.contacts.telegram} target="_blank" rel="noopener">
          <TelegramIcon />
          Telegram
        </a>
        <a href={nav.contacts.viber}>
          <ViberIcon />
          Viber
        </a>
      </div>
      <a className="call__direct" href={phones[first]?.href}>
        <PhoneIcon />
        {P.direct}
      </a>
    </div>
  );
}
