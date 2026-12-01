"use client";
/*
 * The contact pill beside the header's CTA: Telegram, Viber, and the phone, whose small card lists the two numbers
 * (config/contacts). The card opens on 150 ms of hover or a click, stays while the pointer is on the phone or the
 * card, closes 220 ms after it leaves the pill, at once when it moves on to Telegram or Viber, on Esc (focus back to the
 * button) or a click outside.
 * On a computer Telegram and Viber open a card of the same kind on a click (the owner, 30 Nov 2026: two attempts to
 * reach the studio from a computer ended on these buttons, where a computer often has no app to open): the number or
 * the username, «Скопіювати», a QR code to open the chat on the phone, and the app's own link. Every card has its copy
 * and its QR code, the phones' too. The buttons look as before; on a phone or a tablet they open the apps as before.
 */
import { useEffect, useRef, useState } from "react";
import { CONTACTS_QR } from "@/config/contacts-qr";
import { useSiteNav } from "./SiteNavProvider";
import "./contacts.css";

/* The icons, solid (the owner, 3 Nov: the outlined ones read as drawn by hand): Telegram's plane with its fold cut
   through, Viber's bubble with the handset cut out of it, the handset with two waves. A hover in the pill sets them
   moving (contacts.css). Used in the menu and the footer too. */
export function TelegramIcon() {
  return (
    <svg className="ico ico--tg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fillRule="evenodd" d="M21.4 3.3 2.5 10.6c-.8.3-.7 1.4.1 1.6l5 1.6 1.8 5.4c.2.6 1 .8 1.5.3l2.6-2.4 4.8 3.5c.6.4 1.4.1 1.6-.6L22.6 4.6c.2-.9-.5-1.6-1.2-1.3ZM8.9 13.5l8.6-6.3-7.1 7.4-.6 3.2-.9-4.3Z" />
    </svg>
  );
}

export function ViberIcon() {
  return (
    <svg className="ico ico--viber" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fillRule="evenodd"
        d="M12 2.4c5.7 0 9 2.5 9 8.1s-3.3 8.1-9 8.1c-.7 0-1.4 0-2-.1l-3 2.9c-.4.4-1 .1-1-.4v-3.2c-2.2-1.2-3-3.5-3-7.3 0-5.6 3.3-8.1 9-8.1ZM15.58 12.05c-.57 0-1.11-.09-1.62-.26-.16-.06-.34-.01-.46.11l-.72.91c-1.3-.62-2.52-1.79-3.17-3.14l.9-.76c.12-.13.16-.31.11-.47-.17-.51-.26-1.06-.26-1.62 0-.25-.21-.46-.46-.46H8.31C8.06 6.36 7.76 6.47 7.76 6.82c0 4.27 3.56 7.82 7.82 7.82.33 0 .46-.29.46-.54v-1.59c0-.25-.21-.46-.46-.46Z"
      />
    </svg>
  );
}

export function PhoneIcon() {
  return (
    <svg className="ico ico--phone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M18.61 15.64c-1.11 0-2.18-.18-3.18-.5-.32-.11-.67-.03-.91.22l-1.41 1.77c-2.55-1.22-4.93-3.51-6.2-6.15l1.75-1.49c.24-.25.32-.6.22-.92-.33-1-.5-2.07-.5-3.18 0-.49-.41-.89-.89-.89H4.37c-.48 0-1.07.22-1.07.89 0 8.36 6.96 15.31 15.31 15.31.64 0 .89-.57.89-1.06v-3.11c0-.49-.41-.89-.89-.89Z" />
      <path className="ico__wave" d="M14.4 7a2.7 2.7 0 0 1 2.6 2.6" />
      <path className="ico__wave" d="M14.6 3.6a6 6 0 0 1 5.8 5.8" />
    </svg>
  );
}

/** The envelope, solid like the others, its flap cut through (the footer's mail line, 12 Nov 2026) */
export function MailIcon() {
  return (
    <svg className="ico ico--mail" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fillRule="evenodd" d="M4.2 4.8h15.6c1 0 1.8.8 1.8 1.8v10.8c0 1-.8 1.8-1.8 1.8H4.2c-1 0-1.8-.8-1.8-1.8V6.6c0-1 .8-1.8 1.8-1.8Zm.1 2.6 7.7 5.5 7.7-5.5v2l-7.7 5.5-7.7-5.5v-2Z" />
    </svg>
  );
}

const INTENT = 150;
const GRACE = 220;
/** a computer: a mouse or a trackpad is the main pointer (as layout/call) */
const DESK = "(hover: hover) and (pointer: fine)";

type Kind = "phones" | "tg" | "viber";

/** «Скопіювати»: the value to the clipboard, the mark turning into a lime check for a moment (as the call window's) */
function Copy({ value, label, done, short = false }: { value: string; label: string; done: string; short?: boolean }) {
  const [ok, setOk] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      className={ok ? "contacts__copy is-done" : "contacts__copy"}
      type="button"
      aria-label={`${label}: ${value}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          return;
        }
        setOk(true);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOk(false), 2200);
      }}
    >
      <svg className="contacts__copy-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
        <path d="M15.5 5.5v-.25A1.75 1.75 0 0 0 13.75 3.5h-8.5A1.75 1.75 0 0 0 3.5 5.25v8.5c0 .97.78 1.75 1.75 1.75h.25" />
      </svg>
      <svg className="contacts__copy-ok" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
      {!short && <span aria-hidden="true">{ok ? done : label}</span>}
      <span className="visually-hidden" role="status">{ok ? done : ""}</span>
    </button>
  );
}

/** The QR code for a link (config/contacts-qr, read back when it was made), dark on a light tile, and what to do
 *  with it; none for a link it has no code for */
function Qr({ href, note }: { href: string; note: string }) {
  const q = CONTACTS_QR[href];
  if (!q) return null;
  return (
    <div className="contacts__qr">
      <svg viewBox={`-2 -2 ${q.n + 4} ${q.n + 4}`} aria-hidden="true" focusable="false" shapeRendering="crispEdges">
        <rect x="-2" y="-2" width={q.n + 4} height={q.n + 4} rx="1.5" />
        <path d={q.d} />
      </svg>
      <p>{note}</p>
    </div>
  );
}

export function Contacts() {
  const nav = useSiteNav();
  const L = nav.labels;
  const c = nav.contacts;
  const [which, setWhich] = useState<Kind | null>(null);
  const open = which !== null;
  const setOpen = (on: boolean) => setWhich(on ? "phones" : null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const timer = useRef(0);
  const hoverOpened = useRef(false);
  /** opened from the keyboard (a click with no pointer, detail 0): the card takes the focus once drawn */
  const byKeys = useRef(false);
  useEffect(() => {
    if (!which || !byKeys.current) return;
    byKeys.current = false;
    const f = requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("#contacts-card button, #contacts-card a")?.focus());
    return () => cancelAnimationFrame(f);
  }, [which]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setWhich(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const back = root.current?.contains(document.activeElement);
      setWhich(null);
      if (back) (opener.current ?? button.current)?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  // a number in the card, clicked on a computer, opens the call window under the phone button (layout/call): the card goes
  useEffect(() => {
    const off = () => {
      clearTimeout(timer.current);
      hoverOpened.current = false;
      setOpen(false);
    };
    window.addEventListener("eclo:call", off);
    return () => window.removeEventListener("eclo:call", off);
  }, []);

  const mouse =(e: React.PointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";
  const later = (fn: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(fn, ms);
  };
  /** The pointer moved on to Telegram or Viber: the phone's card (opened by the hover) goes at once. */
  const leavePhone = (e: React.PointerEvent) => {
    if (!mouse(e)) return;
    clearTimeout(timer.current);
    if (which === "phones" && hoverOpened.current) setOpen(false);
  };
  /** Telegram or Viber on a computer: its card in place of the app (a second click closes it); elsewhere, and with a
   *  modifier key (a new tab), the link as before */
  const chat = (kind: Kind, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!matchMedia(DESK).matches || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    clearTimeout(timer.current);
    hoverOpened.current = false;
    opener.current = e.currentTarget;
    byKeys.current = e.detail === 0 && which !== kind;
    setWhich(which === kind ? null : kind);
  };
  const raw = (href: string) => href.replace(/^tel:/, "");

  return (
    <div
      className="contacts"
      ref={root}
      onPointerLeave={(e) => mouse(e) && hoverOpened.current && later(() => setOpen(false), GRACE)}
      onPointerEnter={() => clearTimeout(timer.current)}
      onBlur={(e) => {
        if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <a className="contacts__btn" href={c.telegram} target="_blank" rel="noopener" aria-label={L.telegram} title="Telegram" aria-expanded={which === "tg" ? true : undefined} onPointerEnter={leavePhone} onClick={(e) => chat("tg", e)}>
        <TelegramIcon />
      </a>
      <a className="contacts__btn" href={c.viber} aria-label={L.viber} title="Viber" aria-expanded={which === "viber" ? true : undefined} onPointerEnter={leavePhone} onClick={(e) => chat("viber", e)}>
        <ViberIcon />
      </a>
      <button
        ref={button}
        className="contacts__btn"
        type="button"
        aria-expanded={which === "phones"}
        aria-controls="contacts-card"
        aria-label={L.phones}
        title={L.phones}
        onPointerEnter={(e) => {
          if (!mouse(e) || open) return;
          opener.current = button.current;
          later(() => {
            hoverOpened.current = true;
            setOpen(true);
          }, INTENT);
        }}
        onPointerLeave={() => !open && clearTimeout(timer.current)}
        onClick={(e) => {
          clearTimeout(timer.current);
          opener.current = button.current;
          byKeys.current = e.detail === 0 && which !== "phones";
          if (which === "phones" && hoverOpened.current) return void (hoverOpened.current = false); // a click keeps the hover's card
          hoverOpened.current = false;
          setWhich(which === "phones" ? null : "phones");
        }}
      >
        <PhoneIcon />
      </button>

      <div className="contacts__card" id="contacts-card" hidden={!open} data-kind={which ?? undefined}>
        {which === "phones" && (
          <>
            <p className="contacts__k">{L.phones}</p>
            <ul>
              {c.phones.map((p) => (
                <li className="contacts__line" key={p.href}>
                  <a className="contacts__phone" href={p.href} aria-label={`${L.call}: ${p.text}`}>
                    <PhoneIcon />
                    <span>{p.text}</span>
                  </a>
                  <Copy value={raw(p.href)} label={L.panel.copy} done={L.panel.copied} short />
                </li>
              ))}
            </ul>
            <Qr href={c.phones[0]?.href ?? ""} note={L.qr.call} />
            <div className="contacts__chats">
              <a href={c.telegram} target="_blank" rel="noopener">
                <TelegramIcon />
                Telegram
              </a>
              <a href={c.viber}>
                <ViberIcon />
                Viber
              </a>
            </div>
          </>
        )}
        {(which === "tg" || which === "viber") && (
          <>
            <p className="contacts__k">{which === "tg" ? "Telegram" : "Viber"}</p>
            <div className="contacts__line contacts__line--main">
              <span className="contacts__v">{which === "tg" ? c.telegramText : c.viberText}</span>
              <Copy value={(which === "tg" ? c.telegramText : c.viberText).replace(/\s/g, "")} label={L.panel.copy} done={L.panel.copied} />
            </div>
            <Qr href={which === "tg" ? c.telegram : c.viber} note={L.qr.write} />
            <a className="contacts__open" href={which === "tg" ? c.telegram : c.viber} target={which === "tg" ? "_blank" : undefined} rel={which === "tg" ? "noopener" : undefined}>
              {which === "tg" ? <TelegramIcon /> : <ViberIcon />}
              {which === "tg" ? L.telegram : L.viber}
            </a>
          </>
        )}
      </div>
    </div>
  );
}
