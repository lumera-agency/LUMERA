"use client";
import { useId, useState } from "react";
import "./form-more.css";

/**
 * The form's optional part, folded on every screen (the owner, 30 Nov 2026: «только имя и телефон или ник в Telegram,
 * остальное гармошкой, только по желанию»): the form is two fields and a button; one line with a plus opens the rest
 * (the task, the site, a site the visitor likes, a comment) and closes it again (ai.css). A quick pick pressed from the
 * page (Talk) opens it, so the reader sees what was added.
 */
export function FormMore({ label, opt, children }: { label: string; opt?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  // (the pages' labels began with «+ » when the line was a phone's only: the plus is drawn now)
  const text = label.replace(/^\+\s*/, "");
  return (
    <div className={`ai-fmore${open ? " is-open" : ""}`} onClickCapture={(e) => { if ((e.target as HTMLElement).closest(".ai-pick")) setOpen(true); }}>
      <button className="ai-fmore__btn" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        <i className="ai-fmore__sign" aria-hidden="true" />
        {/* (one line of words: a long label wraps at the left, «необов’язково» runs on after it) */}
        <span className="ai-fmore__t">
          {text}
          {opt && <> <span className="ai-fmore__opt">{opt}</span></>}
        </span>
      </button>
      <div className="ai-fmore__body" id={id}>{children}</div>
    </div>
  );
}
