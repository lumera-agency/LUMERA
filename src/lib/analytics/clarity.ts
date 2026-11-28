/**
 * Microsoft Clarity (the owner, 28 Nov 2026: the project «ECLO Studio — eclo.com.ua», his task «подключить Microsoft
 * Clarity»): each visit as a recording, with click and scroll maps. The question it is here for: on which screen of
 * /dyzain-i-saity the visitors from Google Ads leave on a phone.
 *
 * The root layout writes this script after GA4's (lib/analytics/ga4.ts) into every page of both languages, in the
 * production build only (previews and local hosts record nothing), as the body's first markup: it runs while the page
 * is parsed, so a recording has the visit's first seconds, and Clarity's own file loads async and holds nothing up.
 * (The task's next/script with afterInteractive would start only after hydration and be a second way in for analytics.)
 *
 * What it adds to the recordings:
 * - tags for the filters: lang (the page's language, uk or ru) and source = google_ads on a landing from an ad (gclid,
 *   gbraid or wbraid in the address);
 * - events: click_phone, click_telegram, click_viber (the links GA4's click events count, by the same rules) and
 *   lead_form (a lead the server took: window.ecloTrackLead in ga4.ts calls it).
 *
 * Set in the Clarity project, not here: masking Balanced (numbers and e-mail addresses hidden; what is typed into a field
 * is hidden in every mode), cookies and bot filtering on. The sums stay readable in the recordings: data-clarity-unmask
 * on the sites page's prices (the first screen's list, the formats' tabs with their stages, the calculator's card; the
 * card's own form keeps its mask). No identify call: Clarity never gets a visitor's name, phone or e-mail. No consent
 * call either: for visitors from the EEA, the UK and Switzerland Clarity sets no cookies without one (its consent mode,
 * since 31 Oct 2025), as GA4 here. The content policy lets Clarity's hosts in (next.config.ts) and the privacy page
 * says what it records (messages/privacy).
 */
export const CLARITY_ID = "zjwqe9bzto";

export const CLARITY_SCRIPT = `
(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_ID}");

clarity("set", "lang", document.documentElement.lang || "uk");
if (/[?&](gclid|gbraid|wbraid)=/.test(location.search)) clarity("set", "source", "google_ads");

document.addEventListener("click", function (e) {
  var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
  if (!a) return;
  var h = (a.getAttribute("href") || "").toLowerCase();
  if (h.indexOf("tel:") === 0) clarity("event", "click_phone");
  else if (h.indexOf("t.me/") > -1 || h.indexOf("telegram.me/") > -1 || h.indexOf("tg://") === 0) clarity("event", "click_telegram");
  else if (h.indexOf("viber://") === 0 || h.indexOf("viber.me") > -1 || h.indexOf("viber.com/") > -1) clarity("event", "click_viber");
}, true);
`;
