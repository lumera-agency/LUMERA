/*
 * «Дизайн і сайти» (/dyzain-i-saity), Next: the page's behaviour, ported from the static page's js/sites-page.js as an
 * island, as the AI pages' runtime was (React owns the markup and its life, this module the choreography). The main
 * page's own parts do the rest: the topbar, the phone menu, UA · RU, the FAQ, the form (sections/contact/lead-form.js),
 * the footer with its chrome wordmark and the live stone behind the first screen (AiStoneSlot). Started by SitesRuntime.
 *
 * Prices and weeks: the main page's configurator engine (bundled), Лендінг+ as LANDING_PLUS below (approved by the owner
 * on 14 Oct 2026: $700) until the engine has it. The weeks follow engine.js's own formula (calculateTimeline).
 *
 * Motion rules (the owner's): every scene plays once as it comes into view, with WAAPI on transform and opacity only;
 * on phones one scene at a time; at rest nothing runs; with reduced motion every scene shows its final frame. The CSS
 * default of each scene IS its final frame: `.is-pre` holds the start frame until it plays.
 */
import * as ENGINE from '@/components/sections/pricing/configurator/engine.js';
import { STRINGS } from '@/components/sections/pricing/configurator/strings.js';
import { leadForm, goToForm as glideToForm, sendLead, contactOk } from '@/components/sections/contact/lead-form.js';
import { restorePlace, restoreScroll } from '@/lib/boot';
import { getLenis } from '@/lib/scroll';
import { applyPromoPrices, onSale, promoOn, promoPair, promoPrice } from '@/components/sale/promo.js';
import { SPRING, slideIn, rollNumber } from './sites-rb.js';
import { spotlight, initTilt, mountGlide, beamOnView, deltaChip } from './fx-page.js';
import { mountHow } from './fx-how.js';
// the samples' own styles come with this script, which builds the samples, as the main page's configurator has them
// (10 Nov 2026: in the page's HTML they were most of its 322 KB, twice over, the CSS inlined and again in React's data,
// for blocks a screen or more below; their few rules for the page itself are copied into sites.css: the rolling digits)
import '../sites-pv.css';
import '../clinic/clinic.css';
import '../shop/shop.css';

/** The words the page writes (the page's language, from the server: SitesRuntime's `strings`, the static page's keys). */
let words = {};
const t = (key, fallback = '') => words[key] ?? fallback;

const root = document.documentElement;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const OG = new URLSearchParams(location.search).has('og');
if (OG) root.classList.add('og-render');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = !reducedMotion && !OG && typeof Element.prototype.animate === 'function';
const phoneMQ = window.matchMedia('(max-width: 600px)');
const narrowMQ = window.matchMedia('(max-width: 860px)');
/** the page's phone layout (sites.css, sites-hero.css): narrow, or a phone on its side */
const phoneLayoutMQ = window.matchMedia('(max-width: 760px), (orientation: landscape) and (max-height: 500px)');
/* The formats' page-long stills in AVIF where the browser decodes it, WebP elsewhere: each has its .avif beside its
   .webp, 28% lighter in all at the same look (12 Nov 2026: quality 60 against the WebP, no difference seen at 4x).
   Asked once, of a one-pixel picture */
const stillFormat = new Promise((resolve) => {
  const probe = new Image();
  probe.onload = () => resolve(probe.width === 1 ? 'avif' : 'webp');
  probe.onerror = () => resolve('webp');
  probe.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAFwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAH21kYXQSAAoFGAAGBCAyDBgACiiihAAAsBKamA==';
});
const fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_IO = 'cubic-bezier(0.65, 0, 0.35, 1)';
const NBSP = ' ';

const pricesReady = Promise.resolve(ENGINE);
const stringsReady = Promise.resolve(STRINGS);

/* ---------- the numbers ---------- */
// «Шаблон» (the owner's spec, 1 Dec 2026): $200, 2 days after the materials, no 3D; first, as the prices go up
const FORMATS = ['template', 'landing', 'landingPlus', 'corporate', 'ecommerce'];
// Лендінг+: the owner's OK, 14 Oct 2026 ($700). In engine.js since 17 Oct (the main page's configurator has it);
// this stays the fallback, like FALLBACK below
// (the owner, 30 Nov 2026: «лендинг плюс до 7 дней»: [0, 1] weeks, said «до 7 днів», as in engine.js)
const LANDING_PLUS = { price: 700, weeks: [0, 1], design: [300, 1], motion: [200, 0.5], lang: [100, 0] };
// engine.js's numbers (the weeks as of 30 Nov 2026), used only if it can't be read: [price, weeks]
const FALLBACK = {
  template: { price: 200, weeks: [2 / 7, 2 / 7], design: [0, 0], motion: [0, 0], lang: [100, 0] },
  landing: { price: 500, weeks: [3 / 7, 3 / 7], design: [200, 1], motion: [150, 0.5], lang: [100, 0] },
  corporate: { price: 900, weeks: [1, 2], design: [400, 1.5], motion: [250, 1], lang: [150, 0.5] },
  ecommerce: { price: 1500, weeks: [0, 4], design: [600, 2], motion: [300, 1], lang: [200, 0.5] },
  three: [400, 1],
};
const TABLE = { ...FALLBACK, landingPlus: LANDING_PLUS };
let engine = null;
let strings = null;

function readEngine(e) {
  const P = e?.PRICING;
  if (!P) return;
  const per = (v, f) => (typeof v === 'object' && v !== null ? v[f] ?? v.landing : v);
  for (const f of FORMATS) {
    try {
      const n = (v) => { if (!Number.isFinite(v)) throw new Error('not a number'); return v; };
      TABLE[f] = {
        price: n(P.formats[f].price),
        weeks: [n(P.formats[f].weeks[0]), n(P.formats[f].weeks[1])],
        design: [n(per(P.design.custom.price, f)), n(per(P.design.custom.weeks, f))],
        // animation is in every format's price (14 Oct here, 9 Nov in the engine too): nothing to add
        motion: [0, 0],
        lang: [n(per(P.secondLanguage.price, f)), n(per(P.secondLanguage.weeks, f))],
      };
    } catch { /* this format keeps its fallback */ }
  }
  if (Number.isFinite(P.threeDHero?.price) && Number.isFinite(P.threeDHero?.weeks)) TABLE.three = [P.threeDHero.price, P.threeDHero.weeks];
}

const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
const money = (n) => (typeof engine?.money === 'function' ? engine.money(n) : `€${group(n)}`);
// (only if strings.js can't be read: the same words as its duration(), «3 дні», «до 7 днів», «1–2 тижні»)
const WEEKS_FALLBACK = (() => {
  const U = {
    uk: [['день', 'дні', 'днів'], ['дня', 'днів', 'днів'], ['тиждень', 'тижні', 'тижнів'], ['тижня', 'тижнів', 'тижнів']],
    ru: [['день', 'дня', 'дней'], ['дня', 'дней', 'дней'], ['неделя', 'недели', 'недель'], ['недели', 'недель', 'недель']],
  };
  const pl = (n, f) => { const a = n % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2]; };
  const make = ([day, dayUpTo, week, weekUpTo]) => (a, b) => {
    const d = (w) => Math.round(w * 7);
    if (a <= 0) { const n = b <= 1 ? d(b) : Math.ceil(b - 1e-9); return `до ${n} ${pl(n, b <= 1 ? dayUpTo : weekUpTo)}`; }
    if (b < 1 - 1e-9) { const x = d(a), y = d(b); return `${x === y ? x : `${x}–${y}`} ${pl(y, day)}`; }
    const x = Math.max(1, Math.ceil(a - 0.25)), y = Math.max(x, Math.ceil(b - 1e-9));
    return `${x === y ? x : `${x}–${y}`} ${pl(y, week)}`;
  };
  return { uk: make(U.uk), ru: make(U.ru) };
})();
const lang = () => (root.lang === 'ru' ? 'ru' : 'uk');
const weeksText = (a, b) => (typeof strings?.weeks === 'function' ? strings.weeks(a, b) : WEEKS_FALLBACK[lang()](a, b)).replace(/ /g, NBSP);

/** A project's sum and weeks: engine.js's own formula (calculateTimeline), for all four formats. */
function estimate({ format, design, motion: anim, three, second }) {
  const row = TABLE[format];
  // (no 3D in the template: «Є у форматі Лендінг»)
  if (format === 'template') three = false;
  let sum = row.price;
  if (design === 'custom') sum += row.design[0];
  if (anim) sum += row.motion[0];
  if (three) sum += TABLE.three[0];
  if (second) sum += row.lang[0];
  // design-side work overlaps: the longest counts in full, the rest at half; the translation comes after
  const overlapping = [design === 'custom' ? row.design[1] : 0, anim ? row.motion[1] : 0, three ? TABLE.three[1] : 0]
    .filter(Boolean).sort((a, b) => b - a);
  let extra = overlapping.length ? overlapping[0] + overlapping.slice(1).reduce((s, w) => s + w, 0) * 0.5 : 0;
  if (second) extra += row.lang[1];
  // (a «до» span, min 0, stays «до» with its extras, as in engine.js)
  return { sum, min: row.weeks[0] > 0 ? row.weeks[0] + Math.floor(extra) : 0, max: row.weeks[1] + Math.max(0, Math.ceil(extra - 0.25)) };
}

let startedOn = null;

export function startSites({ strings = {} } = {}) {
  const page = document.querySelector('main#main');
  if (!page || startedOn === page) return;
  startedOn = page;
  words = strings;
  boot();
}

async function boot() {
  const [e, s, pv] = await Promise.all([pricesReady, stringsReady, import('./sites-pv.js').catch((error) => { console.warn('[samples]', error); return null; })]);
  pvModule = pv;
  engine = e;
  readEngine(e);
  strings = s?.[lang()] ?? null;
  fillFacts();
  initPromo();
  initPicks();
  initSticky();
  initSumCorner();
  initToTop();
  initCover();
  initScenes();
  initDialogs();
  initCalc();
  initCalcLead();
  initAsk();
  initExamples();
  initFull();
  initFullView();
  initCompare();
  initFormatLinks();
  initVersus();
  initPath();
  initHow();
  initTabs();
  initSumbar();
  initCards();
  initMarks();
  arrive();
}

/* the page's own sums roll in 300 ms, the digits 30 ms apart (2 Dec 2026, Emil Kowalski's remove-animations at the owner's
   word: a value changed by the person's own choice keeps its roll, quicker; it took 650 ms plus 40 ms a digit) */
const QUICK = { duration: 300, step: 30 };

let promoActive = false;

function initPromo() {
  if (!promoOn()) return;
  promoActive = true;
  document.documentElement.dataset.promo = 'sites';
  for (const was of $$('[data-fprice]')) {
    // «Шаблон» is out of the sale (the owner, 2 Dec 2026: «шаблон за 200 скидок нет»): its $200 is never struck
    if (!onSale(was.dataset.fprice)) continue;
    const base = estimate({ format: was.dataset.fprice, design: 'essential' });
    was.classList.add('is-was');
    was.setAttribute('aria-hidden', 'true');
    const now = document.createElement(was.tagName === 'EM' ? 'em' : 'b');
    now.className = 'st-promo-now';
    now.textContent = money(promoPrice(base.sum));
    was.after(now);
  }
  for (const was of [$('[data-calc-price]'), $('[data-sumbar-price]')].filter(Boolean)) {
    was.classList.add('is-was');
    was.setAttribute('aria-hidden', 'true');
    const now = document.createElement('b');
    now.className = 'st-promo-now';
    now.dataset.promoCalc = '';
    was.after(now);
  }
  applyPromoPrices();
}

function promoCalc(sum, format) {
  if (!promoActive) return;
  // the template's sum stands as it is: not struck, no sale price, no «Ваша знижка» (the owner, 2 Dec 2026)
  const sale = onSale(format);
  for (const was of [$('[data-calc-price]'), $('[data-sumbar-price]')].filter(Boolean)) {
    was.classList.toggle('is-was', sale);
    if (sale) was.setAttribute('aria-hidden', 'true');
    else was.removeAttribute('aria-hidden');
  }
  for (const el of $$('[data-promo-calc]')) {
    el.hidden = !sale;
    el.textContent = money(promoPrice(sum));
  }
  for (const el of $$('[data-promo-save]')) el.textContent = money(sum - promoPrice(sum));
  for (const el of $$('.st-promo-save')) el.hidden = !sale;
}

/* ---------- prices and weeks on the page: [data-fprice] / [data-fweeks] = a format; [data-price-line] = text with
   {landing} {landingPlus} {corporate} {ecommerce} and {wLanding}… tokens ---------- */
function fillFacts() {
  const tokens = {};
  for (const f of FORMATS) {
    const base = estimate({ format: f, design: 'essential' });
    const key = f.charAt(0).toUpperCase() + f.slice(1);
    tokens[f] = money(base.sum);
    tokens[`w${key}`] = weeksText(base.min, base.max);
  }
  for (const el of $$('[data-fprice]')) el.textContent = tokens[el.dataset.fprice] ?? el.textContent;
  for (const el of $$('[data-fweeks]')) {
    const key = el.dataset.fweeks;
    el.textContent = tokens[`w${key.charAt(0).toUpperCase()}${key.slice(1)}`] ?? el.textContent;
  }
  // the sums become <b> (text nodes only: no HTML from the dictionary)
  for (const el of $$('[data-price-line]')) {
    if (!/\{\w+\}/.test(el.textContent)) continue;
    el.replaceChildren(...el.textContent.split(/(\{\w+\})/).map((part) => {
      const key = part.match(/^\{(\w+)\}$/)?.[1];
      return key && tokens[key] ? Object.assign(document.createElement('b'), { textContent: tokens[key] }) : part;
    }));
  }
}

/* ---------- phones (the owner, 2 Dec 2026): block 2 «Формати» is not shown, «Як працюємо» comes after the first screen
   (its own copy, #how-m) and then the calculator; computers keep block 2, the mini table, the calculator, … «Як працюємо»
   (#how). A format chosen elsewhere opens block 2, or the calculator where block 2 is not shown; a link to a block that
   is not shown in this layout goes to its twin, data-twin (lib/scroll routeAnchorLinks, arrive() below) ---------- */
const isShown = (el) => !!el && el.getClientRects().length > 0;
const formatsPlace = () => (isShown($('#formats')) ? $('#formats') : $('#kalkuliator'));

/* ---------- where the visitor lands: back where they were after a language switch or a reload, else at the #block ---------- */
function arrive() {
  if (restoreScroll() || restorePlace()) return;
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && document.getElementById(id);
  if (!target) return;
  // a link to one format (the site menu: …#fmt-tab-landingPlus): that format is chosen, the page opens at block 2
  if (target.matches('.st-rail__t')) {
    setFormat(target.dataset.tab, 'url');
    formatsPlace()?.scrollIntoView({ block: 'start', behavior: 'instant' });
    return;
  }
  const twin = !isShown(target) && target.dataset.twin ? document.getElementById(target.dataset.twin) : null;
  (isShown(twin) ? twin : target).scrollIntoView({ block: 'start', behavior: 'instant' });
}

/* ---------- the cards' touches (js/sites-fx-page.js): the light under the mouse on the rail and the extras, the first
   screen's sample leaning to the mouse, a lap of light round the sum on first sight (no magnetic buttons: the owner,
   15 Oct; the buttons are the main page's, css/sites-btn.css) ---------- */
/* «під ключ» in block 2's title under a lime highlighter (the owner, 23 Nov 2026, as the ads page's case numbers): it
   sweeps in once as the title comes in; already on the screen at the start, or without motion, it is simply there.
   The state sits on the title, which the line split keeps (it may re-make the words inside on a resize) */
function initMarks() {
  if (!motion || !('IntersectionObserver' in window)) return;
  for (const title of $$('.s-head__title')) {
    if (!$('.st-mk', title)) continue;
    const box = title.getBoundingClientRect();
    if (box.top < innerHeight && box.bottom > 0) continue;
    title.classList.add('st-mk-wait');
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      io.disconnect();
      title.classList.add('st-mk-run');
    }, { rootMargin: '0px 0px -14% 0px' });
    io.observe(title);
  }
}

function initCards() {
  if (OG) return;
  for (const card of $$('.st-rail__t, .st-add')) spotlight(card);
  initTilt({ motion });
  beamOnView($('.st-sum'), { motion });
}

const lead = {};
const formatName = (f) => text(`sites.f.${{ template: 'tpl', landing: 'landing', landingPlus: 'plus', corporate: 'corp', ecommerce: 'shop' }[f]}.t`, f);
function text(key, fallback = '') {
  return document.querySelector(`[data-i18n="${key}"]`)?.textContent.trim() || t(key, fallback);
}
function formatLine(f) {
  const base = estimate({ format: f, design: 'essential' });
  return [formatName(f), `${text('sites.from', 'від')} ${money(base.sum)}`, weeksText(base.min, base.max)].join(' · ');
}
// the main page's form shows what was chosen in its plan box (leadForm().setPlan), the lines go with the request
function setAttached(summary, details = '') {
  leadForm().setPlan(summary || null, details ? details.split('\n') : []);
}
function pressPick(pick) {
  for (const p of lead.picks) p.setAttribute('aria-pressed', String(p === pick));
  lead.site.hidden = pick?.dataset.pick !== 'update' && !lead.siteInput.value.trim();
}

function initPicks() {
  Object.assign(lead, {
    pack: $('[data-form-plan-input]'),
    clear: $('[data-form-plan-clear]'),
    picks: $$('.ai-pick'),
    site: $('[data-site-field]'),
    siteInput: $('#f-site'),
  });
  if (!lead.pack) return;
  for (const pick of lead.picks) {
    pick.addEventListener('click', () => {
      const on = pick.getAttribute('aria-pressed') !== 'true';
      if (!on) {
        pressPick(null);
        setAttached('');
        return;
      }
      pressPick(pick);
      const what = pick.dataset.pick;
      if (FORMATS.includes(what)) setAttached(formatLine(what));
      else if (what === 'update') {
        setAttached('');
        lead.pack.value = pick.textContent.trim();
        lead.siteInput.focus();
      } else {
        setAttached('');
        lead.pack.value = t('sites.form.pkg.unsure', pick.textContent.trim());
      }
    });
  }
  // the plan box's «×» (the main page's form clears the box itself and focuses the name): the pick goes too
  lead.clear?.addEventListener('click', () => pressPick(null));
  // «Обговорити» on a card or in a panel, and «Опишіть задачу в заявці»: to the form with that choice on
  for (const link of $$('[data-pick-format]')) {
    if (link.closest('dialog')) continue; // the panels handle theirs (they close first)
    link.addEventListener('click', (e) => {
      e.preventDefault();
      pickFormat(link.dataset.pickFormat);
      goToForm(byKeys(e));
    });
  }
  // «Сайт уже є? Можемо оновити його»: the answer opens (since 1 Dec 2026 it waits under «Показати інші питання»: that opens first)
  for (const link of $$('a[href="#faq-has"]')) {
    link.addEventListener('click', () => {
      const item = $('#faq-has');
      if (!item) return;
      const fold = item.closest('details.faq__rest');
      if (fold && !fold.open) fold.open = true;
      item.open = true;
    });
  }
}
function pickFormat(what) {
  const pick = lead.picks.find((p) => p.dataset.pick === what);
  if (!pick) return;
  if (pick.getAttribute('aria-pressed') !== 'true') pick.click();
  else if (FORMATS.includes(what)) setAttached(formatLine(what));
}
// the main page's glide to the form (lead-form.js): the page's smooth scroll, the name field focused with a mouse.
// (QA 19 Oct, S-23) From the keyboard (a click with no pointer behind it: detail 0) the name takes the focus on any
// screen too, so the next key types the name instead of staying in block 2; a tap on a phone never opens its keyboard
function goToForm(kb = false) {
  glideToForm(!motion);
  if (!kb || fineMQ.matches) return; // (with a mouse and a keyboard lead-form.js focuses it itself)
  const field = $('#f-name');
  let tries = 0;
  const focus = () => {
    field?.focus({ preventScroll: true });
    if (field && document.activeElement !== field && ++tries < 30) setTimeout(focus, 150);
  };
  setTimeout(focus, motion ? 400 : 0);
}
const byKeys = (e) => e?.detail === 0;

/* ---------- 5 · questions: FaqList (components/sections/faq) animates the answers, folds the list after the fourth
   (the row «Показати інші питання») and starts it closed on phones; nothing here waits for this script ---------- */

// the main page's button back up (BackToTop) steps aside from the bars in its corner, checking on scroll: a bar that
// comes or goes between two scroll events tells it
const nudgeToTop = () => window.dispatchEvent(new Event('scroll'));

/* ---------- the button back up steps aside over the page's controls in its corner (SitesShell's quiet list: the
   questions, the form, block 2's tabs and buttons, the price card…) and rises over the bars. It checks itself only on a
   scroll, so a change of the page without one (an answer opens, «Що входить у ціну» opens and moves the price's
   button, another format) asks it again ---------- */
function initToTop() {
  let queued = 0;
  const later = () => {
    if (!queued) queued = requestAnimationFrame(() => { queued = 0; nudgeToTop(); });
  };
  document.addEventListener('toggle', later, true); // <details> do not bubble it: caught on the way down
  if (typeof ResizeObserver === 'function') new ResizeObserver(later).observe($('#main') || document.body);
}

/* ---------- computers (the sum card sticky beside the choices, over 860 px): the round «вгору» button lay over the card's
   right edge by 30–37 px at 1024–1920 px for the whole calculator (the bug pass, 2 Dec 2026). While the card runs through
   the bottom band of the screen, where the button stands, html.st-sum-corner steps the button aside (sites.css) ---------- */
function initSumCorner() {
  const card = $('#design-sum');
  if (!card || typeof IntersectionObserver !== 'function') return;
  const wide = matchMedia('(min-width: 861px)');
  let io = null;
  let timer = 0;
  const watch = () => {
    io?.disconnect();
    root.classList.remove('st-sum-corner');
    if (!wide.matches) return;
    io = new IntersectionObserver((entries) => {
      root.classList.toggle('st-sum-corner', entries[entries.length - 1].isIntersecting);
    }, { rootMargin: `-${Math.max(0, window.innerHeight - 140)}px 0px 0px 0px` });
    io.observe(card);
  };
  watch();
  wide.addEventListener('change', watch);
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(watch, 200); }, { passive: true });
}

/* ---------- phones: «Обговорити проєкт» stays at hand once the first screen has passed, not in block 3 (its sum bar
   takes the place) and not at the form ---------- */
function initSticky() {
  const bar = $('[data-sticky]');
  const hero = $('#top');
  if (!bar || !hero) return;
  const link = $('a', bar);
  // (the phone audit, 15 Oct) also while a block's own «Обговорити» is on screen: block 2's card (the open format's)
  // and the end of block 4, so two ember buttons never stand one over the other
  const ends = [$('#kalkuliator'), $('#contact'), $('.footer'), ...$$('.st-stage__acts .btn--primary'), $('.st-hw-end__acts .btn')].filter(Boolean);
  const after = hero.nextElementSibling || hero;
  let heroGone = false;
  const atEnd = new Set();
  const update = () => {
    const on = heroGone && !atEnd.size && phoneMQ.matches && !OG;
    if (bar.classList.contains('is-on') !== on) requestAnimationFrame(nudgeToTop);
    bar.classList.toggle('is-on', on);
    bar.setAttribute('aria-hidden', String(!on));
    link.tabIndex = on ? 0 : -1;
  };
  new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    heroGone = entry.isIntersecting || entry.boundingClientRect.top < 0;
    update();
  }, { rootMargin: '0px 0px -35% 0px' }).observe(after);
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) atEnd.add(entry.target);
      else atEnd.delete(entry.target);
    }
    update();
  });
  ends.forEach((el) => io.observe(el));
  phoneMQ.addEventListener('change', update);
}

/* ---------- 1 → 2 · the formats slide over the first screen again (the owner, 10 Nov 2026; off since 5 Nov), not on a
   phone (the same day: there the page simply scrolls on). CSS: html.ai-stick, a first screen marked data-cover (ai.css) ---------- */
function initCover() {
  const hero = $('.ai-hero[data-cover]');
  if (!hero || OG || typeof ResizeObserver !== 'function') return;
  const phone = phoneLayoutMQ;
  const set = () => root.style.setProperty('--hero-h', `${hero.offsetHeight}px`);
  const pin = () => root.classList.toggle('ai-stick', !phone.matches);
  set();
  pin();
  new ResizeObserver(set).observe(hero);
  phone.addEventListener('change', pin);
  hideUnder(hero);
  dimUnder(hero);
}

/* the first screen dims and steps back a little while block 2 slides over it: here from the block's place, on the
   frames the page moves (none at rest). It was a scroll-driven CSS animation (ai.css ai-hero-cover, flux-lines.css
   st-bg-cover), and after the format tabs a browser kept it at its end, the first screen dimmed back at the top too (the
   owner's screenshot, 27 Nov 2026). Now at the top it is always the plain first screen. The same curve: the words' layer
   to 0.3 and 0.96, the lines to 0.3, from the block's top at the screen's foot to its top at the screen's top. Only
   opacity and transform; with reduced motion, none (as before) */
function dimUnder(hero) {
  const inn = hero.querySelector('.ai-hero__in');
  const bg = hero.querySelector('.ai-hero__bg');
  // (the first block that is shown: block 2 is not on phones, «Як працюємо» follows the first screen there, 2 Dec 2026)
  const blocks = [...(hero.nextElementSibling?.querySelectorAll(':scope > .section') || [])];
  if (!inn || !blocks.length) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let last = -1;
  const paint = () => {
    raf = 0;
    let p = 0;
    const block = root.classList.contains('ai-stick') && !calm.matches ? blocks.find((b) => b.getClientRects().length) : null;
    if (block) {
      const r = block.getBoundingClientRect();
      const vh = window.innerHeight;
      p = Math.min(1, Math.max(0, (vh - r.top) / Math.max(1, Math.min(vh, r.height))));
    }
    p = Math.round(p * 1000) / 1000;
    if (p === last) return;
    last = p;
    const fade = p ? String(1 - 0.7 * p) : '';
    inn.style.opacity = fade;
    if (bg) bg.style.opacity = fade;
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
  paint();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  calm.addEventListener('change', queue);
  phoneLayoutMQ.addEventListener('change', queue);
  // (the block's place moves with the page's height too: a format tab, a panel, the questions' fold)
  new ResizeObserver(queue).observe(document.body);
}

/* the first screen out of sight once the next block has covered it whole (past its rounded top too): its 3D, its
   blurs and its canvases are then neither drawn nor put together by the browser on every frame of the rest of the page
   (10 Nov 2026: «на рабочем компьютере сильно лагает»). CSS: .ai-hero[data-cover].is-under (ai.css) */
function hideUnder(hero) {
  const over = hero.nextElementSibling;
  if (!over || typeof ResizeObserver !== 'function') return;
  let top = 0;
  let hidden = null;
  let raf = 0;
  const measure = () => { top = over.getBoundingClientRect().top + window.scrollY; };
  const check = () => {
    raf = 0;
    const now = root.classList.contains('ai-stick') && window.scrollY > top + 48;
    if (now === hidden) return;
    hidden = now;
    hero.classList.toggle('is-under', now);
  };
  const again = () => { measure(); check(); };
  again();
  new ResizeObserver(again).observe(document.body);
  addEventListener('resize', again);
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
}

/* ==========================================================================
   Scenes (the AI pages' queue)
   ========================================================================== */
const scenes = [];
let current = null;
let glide = null; // block 2's rail: the chosen tab's black card and its line (js/sites-fx-page.js mountGlide)
const queue = [];

function initScenes() {
  const defs = {
    build: playBuild,
    'stage-landing': playDev,
    'stage-plus': playDev,
    'stage-corp': playDev, // (16 Oct: the fan of cards is gone; the site scrolls through its pages)
    'stage-shop': playDev,
    'stage-tpl': playDev, // («Шаблон», 1 Dec 2026: the client site the switch shows tours as the samples do)
    how: playHow,
  };
  for (const el of $$('[data-scene]')) {
    const play = defs[el.dataset.scene];
    if (!play) continue;
    const scene = { el, play, anims: [], playing: false, played: false, inView: false, skip: null, token: 0 };
    scenes.push(scene);
    scene.replay = $(`[data-replay~="${el.dataset.scene}"]`);
    scene.replay?.addEventListener('click', () => request(scene, true));
  }
  if (!motion) {
    root.classList.add('ai-go');
    scenes.forEach((s) => { s.played = true; });
    return;
  }
  const vh = window.innerHeight;
  for (const scene of scenes) {
    const r = scene.el.getBoundingClientRect();
    // (upright, a phone or a tablet, not the computer's sheet: the first screen's sample site sits under the prices,
    // below the first screen; it is there whole as it
    // comes up, the owner, 30 Nov 2026: assembled only past a fifth of it in view, it stood black, «человек решит, что
    // страница кончилась»; ↻ still plays the assembly)
    if (scene.el.dataset.scene === 'build' && !matchMedia('(min-width: 761px) and (min-aspect-ratio: 1/1) and (min-height: 501px)').matches) {
      scene.played = true;
      showReplay(scene);
      continue;
    }
    if (r.bottom < 0) {
      scene.played = true;
      showReplay(scene);
    } else if (r.top > vh * 0.82 || !scene.el.offsetParent) {
      setPre(scene, true);
    } else {
      scene.inView = true;
      request(scene);
    }
  }
  root.classList.add('ai-go');
  for (const scene of scenes) {
    const start = Number(scene.el.dataset.sceneStart) || 0.12;
    new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      scene.inView = entry.isIntersecting;
      if (scene.inView) {
        if (entry.intersectionRatio >= start - 0.001 && !scene.played && !scene.playing) request(scene);
      } else {
        if (scene.playing) finish(scene);
        const i = queue.indexOf(scene);
        if (i >= 0) queue.splice(i, 1);
      }
    }, { rootMargin: '0px 0px -18% 0px', threshold: [0, start] }).observe(scene.el);
  }
}

function setPre(scene, on) {
  scene.el.classList.toggle('is-pre', on);
  if (on) scene.el.classList.add('is-warm');
}
function showReplay(scene) {
  scene.replay?.classList.add('is-on');
}

let lastStart = -1e9;
function request(scene, replay = false) {
  if (scene.playing || !motion) return;
  if (current && phoneMQ.matches) {
    if (!queue.includes(scene)) queue.push(scene);
    return;
  }
  const since = performance.now() - lastStart;
  if (since < 140) {
    setTimeout(() => { if (!scene.playing && (replay || (!scene.played && scene.inView))) request(scene, replay); }, 160 - since);
    return;
  }
  start(scene, replay);
}

async function start(scene, replay) {
  lastStart = performance.now();
  scene.el.classList.add('is-warm');
  const token = ++scene.token;
  scene.playing = true;
  current = scene;
  scene.anims = [];
  const anims = scene.play(scene, replay) || [];
  setPre(scene, false);
  try {
    await Promise.all([...anims, ...scene.anims].map((a) => (a.finished ? a.finished : a)));
  } catch { /* cancelled */ }
  if (token !== scene.token) return;
  scene.playing = false;
  scene.played = true;
  scene.el.classList.remove('is-warm');
  scene.anims = [];
  scene.skip = null;
  showReplay(scene);
  if (current === scene) current = null;
  if (queue.length) setTimeout(next, 120);
}

function next() {
  if (current) return;
  while (queue.length) {
    const scene = queue.shift();
    if (scene.inView && !scene.played) {
      start(scene, false);
      break;
    }
  }
}

function finish(scene) {
  scene.skip?.();
  for (const a of scene.anims) {
    try { a.finish(); } catch { a.cancel?.(); }
  }
}

/** one animation, registered with its scene so it can be finished early */
function anim(scene, el, keyframes, options) {
  const a = el.animate(keyframes, { fill: 'backwards', easing: EASE, ...options });
  scene.anims.push(a);
  return a;
}
function slide(scene, el, delay, opts) {
  const pair = slideIn(el, delay, opts);
  scene.anims.push(...pair);
  return pair;
}

/* ---------- 1 · «build»: the page as six labelled blocks, then the real first screen in their place, then the phone ---------- */
function playBuild(scene) {
  const desk = $('.st-show__desk', scene.el);
  const build = $('.st-build', desk);
  const bands = $$('.st-build__b', build);
  const parts = $$('.ms [data-b]', desk);
  const phone = $('.st-show__phone', scene.el);
  // a phone: straight to the sample's own first screen, then the phone, no six labelled blocks before it (the owner,
  // 13 Nov 2026: «эта таблица не нужна, сразу просто следующее появление примера»; they held the block about 1.5 s)
  if (phoneLayoutMQ.matches) {
    parts.forEach((part, i) => slide(scene, part, 80 + i * 75, { distance: 18 }));
    anim(scene, phone, [{ opacity: 0, transform: 'translate3d(0, 36px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 600 });
    return [];
  }
  const T = 2350; // the bands' time on the screen
  anim(scene, build, [{ opacity: 1 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], { duration: T, easing: 'linear' });
  bands.forEach((band, i) => {
    const d = 120 + i * 70;
    anim(scene, band, [
      { opacity: 0, transform: 'translate3d(0, 22px, 0) scale(0.98)' },
      { opacity: 1, transform: 'none', offset: 0.24 },
      { opacity: 1, transform: 'none', offset: 0.7 },
      { opacity: 0, transform: 'translate3d(0, 14px, 0)' },
    ], { duration: T - d, delay: d, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  });
  parts.forEach((part, i) => slide(scene, part, 1500 + i * 75, { distance: 18 }));
  anim(scene, phone, [{ opacity: 0, transform: 'translate3d(0, 36px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 2050 });
  return [];
}

/* ---------- 2 · the showroom's stages: the phone comes in, the sample page scrolls down once on the computer and the
   phone and comes back (a longer page takes longer: the volume shows), the ruler lights the blocks as they pass (the
   corporate site: its pages, Головна in full, then the first screen of the others) ---------- */
/** a page-long still as a column of slices (one background image, each slice showing its part) */
function sliceStill(img) {
  const W = Number(img.getAttribute('width')), Hs = Number(img.getAttribute('height'));
  if (!W || !Hs || img.nextElementSibling?.classList.contains('st-dev__col')) return;
  const n = Math.max(1, Math.ceil(Hs / (W * 1.1)));
  const col = document.createElement('div');
  col.className = 'st-dev__col';
  col.setAttribute('aria-hidden', 'true');
  col.style.setProperty('--src', `url("${img.src}")`);
  col.style.setProperty('--n', String(n));
  for (let k = 0; k < n; k++) {
    const slice = document.createElement('i');
    slice.style.aspectRatio = `${W} / ${Hs / n}`;
    slice.style.backgroundPosition = `0 ${n > 1 ? (k / (n - 1)) * 100 : 0}%`;
    col.append(slice);
  }
  img.classList.add('is-src');
  img.after(col);
}

/* ---------- block 2 · Лендінг+'s pages on its stage (the owner, 27 Nov 2026: the landing and 2–3 separate pages; the
   sample shows three): a tab under the frames puts that page's stills in them (decoded first, sliced as the others),
   its sheets on the ruler, and plays the scroll again ---------- */
function initStagePages(room) {
  const art = $('.st-stage[data-fmt="landingPlus"] .st-stage__art', room);
  const bar = art && $('[data-ptabs]', art);
  if (!bar) return;
  const desk = $('.st-dev__desk .st-dev__img', art), phoneImg = $('.st-dev__phone .st-dev__img', art);
  const ruler = $('.st-ruler', art);
  const words = (k) => t(k, '').split('·').map((w) => w.trim()).filter(Boolean);
  let on = 0, tok = 0;
  bar.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pi]');
    if (!b) return;
    const i = Number(b.dataset.pi);
    if (i === on) return;
    on = i;
    const my = ++tok;
    $$('[data-pi]', bar).forEach((x) => x.classList.toggle('is-on', x === b));
    const format = await stillFormat;
    const pick = [[desk, t(i ? `sites.img.landingPlus.p${i}` : 'sites.img.landingPlus', ''), 900], [phoneImg, t(`sites.img.landingPlus.${i ? `p${i}m` : 'm'}`, ''), 300]];
    const ready = await Promise.all(pick.map(async ([img, base, w]) => {
      if (!img || !base) return null;
      // (a phone, or a tablet up to 860 px, takes the 600-px copy of the computer's still, as at the start)
      const src = (narrowMQ.matches && w === 900 ? base.replace(/\.webp$/, '-s.webp') : base).replace(/\.webp$/, `.${format}`);
      const pre = new Image();
      pre.src = src;
      await pre.decode().catch(() => {});
      return [img, src, w, pre.naturalWidth ? Math.round((w * pre.naturalHeight) / pre.naturalWidth) : 0];
    }));
    if (my !== tok) return; // another tab since
    for (const x of ready) {
      if (!x) continue;
      const [img, src, w, h] = x;
      img.src = src;
      if (h) { img.setAttribute('width', String(w)); img.setAttribute('height', String(h)); }
      const col = img.nextElementSibling;
      if (col?.classList.contains('st-dev__col')) col.remove();
      img.classList.remove('is-src');
      sliceStill(img);
    }
    if (ruler) ruler.replaceChildren(...words(i ? `sites.pv.lp.p${i}` : 'sites.pv.lp.n.all').map((w) => Object.assign(document.createElement('li'), { textContent: w })));
    const scene = scenes.find((s) => s.el === art);
    if (!scene) return;
    finish(scene);
    setTimeout(() => request(scene, true), 80);
  });
}

function playDev(scene) {
  // (the template's two client sites share one frame: the one the switch shows is the one that tours)
  const art = $('.st-ex__item:not([hidden])', scene.el) || scene.el;
  const deskImg = $('.st-dev__desk .st-dev__img', art);
  const desk = $('.st-dev__desk .st-dev__col', art) || deskImg;
  const deskVp = $('.st-dev__desk .st-dev__vp', art);
  const phone = $('.st-dev__phone', art);
  const phoneSrc = $('.st-dev__phone .st-dev__img', art);
  const phoneImg = $('.st-dev__phone .st-dev__col', art) || phoneSrc;
  const phoneVp = $('.st-dev__phone .st-dev__vp', art);
  const ruler = $$('.st-ruler li', art);
  // (the phone fades in, 150 ms: it plays on every format switch. It rose 30 px over 700 ms until 2 Dec 2026, Emil
  // Kowalski's remove-animations at the owner's word)
  if (phone) anim(scene, phone, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
  // (15 Oct) the stills are page-long: the scroll starts once they are decoded (the blurred top stands in meanwhile),
  // at most 6 s later; a finish/replay before that cancels it
  const imgs = [deskImg, phoneSrc].filter(Boolean);
  const ready = Promise.race([
    Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => {}) : null))),
    new Promise((r) => setTimeout(r, 6000)),
  ]);
  const token = scene.token;
  let skipped = false;
  scene.skip = () => { skipped = true; };
  return [ready.then(() => (skipped || token !== scene.token ? null : runDev(scene, desk, deskVp, phoneImg, phoneVp, ruler)))];
}
function runDev(scene, desk, deskVp, phoneImg, phoneVp, ruler) {
  const range = desk && deskVp ? Math.max(0, desk.getBoundingClientRect().height - deskVp.clientHeight) : 0;
  if (!range) return null;
  // (the owner, 1 Dec 2026: «плавнее, не так быстро» on every format: about 95 px a second, at least 4 s and at most
  // 15 s down (it was 150 px and 9 s: a long page ran at 450 px a second); longer rests and a softer way back)
  const down = Math.min(15000, Math.max(4000, (range / 95) * 1000));
  const hold = 1200, rest = 1200, back = 2000;
  const T = hold + down + rest + back;
  const frames = (r) => [
    { transform: 'none' },
    { transform: 'none', offset: hold / T, easing: 'cubic-bezier(0.37, 0, 0.63, 1)' },
    { transform: `translateY(${-r}px)`, offset: (hold + down) / T },
    { transform: `translateY(${-r}px)`, offset: (hold + down + rest) / T, easing: EASE_IO },
    { transform: 'none' },
  ];
  anim(scene, desk, frames(range), { duration: T, easing: 'linear' });
  // block 2's rail: the chosen tab's line follows the sample down the page and back
  if (glide?.line) {
    anim(scene, glide.line, [
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(0)', offset: hold / T, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
      { transform: 'scaleX(1)', offset: (hold + down) / T },
      { transform: 'scaleX(1)', offset: (hold + down + rest) / T, easing: EASE_IO },
      { transform: 'scaleX(0)' },
    ], { duration: T, easing: 'linear' });
  }
  const pRange = phoneImg && phoneVp ? Math.max(0, phoneImg.getBoundingClientRect().height - phoneVp.clientHeight) : 0;
  if (pRange) anim(scene, phoneImg, frames(pRange), { duration: T, easing: 'linear' });
  // the ruler: each block lights while the page passes it
  if (ruler.length) {
    const timers = [];
    const step = down / ruler.length;
    // (a ruler with data-stops: where each item starts, as parts of the scroll; else evenly)
    const stops = (ruler[0].parentElement.dataset.stops || '').split(',').map(Number).filter((n) => Number.isFinite(n));
    ruler.forEach((li, i) => {
      const at = stops.length === ruler.length ? stops[i] * down : i * step;
      timers.push(setTimeout(() => { ruler.forEach((x) => x.classList.remove('is-on')); li.classList.add('is-on'); }, hold + at));
    });
    timers.push(setTimeout(() => ruler.forEach((x) => x.classList.remove('is-on')), hold + down + rest));
    scene.skip = () => { timers.forEach(clearTimeout); ruler.forEach((x) => x.classList.remove('is-on')); };
  }
  return Promise.all(scene.anims.map((a) => a.finished)).catch(() => {});
}

/* ---------- 4 · «Як працюємо»: the board comes up, the call's bubbles appear, the plan's boxes tick one by one (the
   rest of the block answers the reading line: js/sites-fx-how.js) ---------- */
// (block 4 «Корінці», 30 Nov 2026: the spines, or a phone's cards, rise one after another; the open stage's plan
// ticks box by box)
function playHow(scene) {
  $$('.st-sp__it', scene.el).forEach((it, i) => anim(scene, it, [{ opacity: 0, transform: 'translate3d(0, 24px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: i * 70 }));
  const open = $('.st-sp__it.is-open', scene.el);
  if (!open) return [];
  $$('.st-bd__bub', open).forEach((bub, i) => anim(scene, bub, [{ opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 420 + i * 110 }));
  $$('.st-bd__box b', open).forEach((box, i) => anim(scene, box, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 420, delay: 720 + i * 150, easing: SPRING }));
  return [];
}

/* ---------- 2 · «Детальніше»: the format's panel (a native modal <dialog>: focus stays inside, Esc and a tap outside close
   it). In the middle on wide screens, a sheet from below on phones ---------- */
function initDialogs() {
  const dialogs = $$('.ai-dlg');
  if (!dialogs.length || typeof HTMLDialogElement !== 'function') return;
  const sheet = () => phoneMQ.matches;
  const fx = new WeakMap();
  const openers = new WeakMap();
  const stopFx = (dlg) => { (fx.get(dlg) || []).forEach((a) => a.cancel()); fx.delete(dlg); };
  const backdrop = (dlg, frames, options) => {
    try { return dlg.animate(frames, { ...options, pseudoElement: '::backdrop' }); } catch { return null; }
  };
  const open = (dlg, opener) => {
    if (dlg.open) return;
    openers.set(dlg, opener);
    stopFx(dlg);
    dlg.showModal();
    root.classList.add('ai-modal');
    if (!motion) return;
    const panel = $('.ai-dlg__panel', dlg);
    const up = sheet();
    fx.set(dlg, [
      panel.animate([{ opacity: up ? 1 : 0, transform: up ? 'translateY(100%)' : 'translateY(20px) scale(0.97)' }, { opacity: 1, transform: 'none' }], { duration: up ? 480 : 440, easing: EASE }),
      backdrop(dlg, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }),
      // (the lists came in line by line after the panel, AnimatedList, up to a second for ten lines; they come with the
      // panel since 2 Dec 2026, Emil Kowalski's remove-animations at the owner's word: the panels open several times a visit)
    ].filter(Boolean));
  };
  const close = async (dlg, after) => {
    if (!dlg.open || dlg.dataset.closing) return;
    if (motion) {
      dlg.dataset.closing = '1';
      stopFx(dlg);
      const panel = $('.ai-dlg__panel', dlg);
      const up = sheet();
      // (closing starts at once: a strong ease-out, Emil Kowalski's review-animations at the owner's word, 2 Dec 2026;
      // it was an ease-in, slow at the start)
      const out = panel.animate([{ opacity: 1, transform: 'none' }, { opacity: up ? 1 : 0, transform: up ? 'translateY(100%)' : 'translateY(12px) scale(0.98)' }], { duration: up ? 300 : 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
      fx.set(dlg, [out, backdrop(dlg, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' })].filter(Boolean));
      await out.finished.catch(() => {});
      delete dlg.dataset.closing;
    }
    dlg.close();
    stopFx(dlg);
    root.classList.remove('ai-modal');
    if (after) after();
    else openers.get(dlg)?.focus({ preventScroll: true });
  };

  for (const button of $$('[data-open]')) {
    const dlg = document.getElementById(button.dataset.open);
    if (dlg) button.addEventListener('click', () => open(dlg, button));
  }
  for (const dlg of dialogs) {
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(dlg); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(dlg); });
    for (const x of $$('[data-close]', dlg)) x.addEventListener('click', () => close(dlg));
    // «Обговорити»: to the form, with this format chosen
    for (const talk of $$('[data-pick-format]', dlg)) {
      talk.addEventListener('click', (e) => {
        e.preventDefault();
        const kb = byKeys(e);
        close(dlg, () => { pickFormat(talk.dataset.pickFormat); goToForm(kb); });
      });
    }
    // «Порахувати з дизайном»: to block 3, with this format chosen
    for (const count of $$('[data-calc-format]', dlg)) {
      count.addEventListener('click', () => close(dlg, () => {
        setFormat(count.dataset.calcFormat);
        $('#kalkuliator')?.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'start' });
        $(`input[name="calc-format"][value="${count.dataset.calcFormat}"]`)?.focus({ preventScroll: true });
      }));
    }
  }
}

/* ==========================================================================
   3 · the price: format × design × extras; the sum rolls, the weeks fade in; «Надіслати розрахунок» → the form
   ========================================================================== */
const state = { format: 'landing', design: 'essential', variant: 1, motion: false, three: false, second: false };
let renderCalc = () => {};
let syncTabs = () => {};
let syncHow = () => {};
/** what was counted, for a request: one line, and the lines with their prices (initCalc sets it) */
let calcPlan = () => ({ summary: '', details: '' });
/** a line of «Що входить у ціну»: its text, or its text and the small note under it (the AI search's) */
const incLine = (li) => {
  const note = $('.st-inc__note', li);
  return note ? [li.firstChild.textContent.trim(), note.textContent.trim()] : li.textContent.trim();
};

/** A format chosen by the visitor, for Google Analytics (format_select: the format and where it was chosen, the
 *  owner's spec, 1 Dec 2026) and, for «Шаблон», Clarity's tag format = template on the recording. Both are there only in
 *  production (lib/analytics); a failure there never stops the page */
function chosen(f, source) {
  try {
    window.ecloTrack?.('format_select', { format: f, source });
    if (f === 'template') window.clarity?.('set', 'format', 'template');
  } catch { /* the choice stands */ }
}

/* ---------- 2 · «Порівняння форматів» (the owner, 3 Dec 2026: «таблица сравнения форматов очень просто выглядит… человек
   выбирает формат сам и сравнивается 1 формат с другим», React Bits and 21st.dev for the look; it took the place of the
   2 Dec mini table): two pickers with a pill that glides to the chosen one, the names and sums swapped in place (the sum
   rolls from the one shown before, 300 ms), the sum and the launch as bars on one scale for the five, a row that says the
   same in both reads quieter («однаково») and «Тільки відмінності» hides it. A format picked in one column that the other
   shows swaps the two. «Порахувати» sets the calculator below and goes to it (GA4 format_select, source «versus») ---------- */
function chipGlide(group) {
  if (!group) return null;
  const pill = document.createElement('i');
  pill.className = 'st-vs__glide';
  pill.setAttribute('aria-hidden', 'true');
  group.prepend(pill);
  let current = null;
  const place = (chip, snap = false) => {
    if (!chip) return;
    current = chip;
    if (snap) pill.classList.add('is-snap');
    pill.style.width = `${chip.offsetWidth}px`;
    pill.style.height = `${chip.offsetHeight}px`;
    pill.style.transform = `translate3d(${chip.offsetLeft}px, ${chip.offsetTop}px, 0)`;
    if (snap) {
      void pill.offsetWidth;
      pill.classList.remove('is-snap');
    }
  };
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => place(current, true)).observe(group);
  return { place };
}

function initVersus() {
  const box = $('[data-vs]');
  if (!box) return;
  const COLS = ['a', 'b'];
  const other = (c) => (c === 'a' ? 'b' : 'a');
  const pick = {};
  for (const c of COLS) pick[c] = $(`input[name="vs-${c}"]:checked`, box)?.value;
  if (!FORMATS.includes(pick.a) || !FORMATS.includes(pick.b)) return;
  // the sums as the page shows them (the sale's while it is on; «Лендінг Старт» out of it) and the longest days
  const shownSum = (f) => {
    const sum = estimate({ format: f, design: 'essential' }).sum;
    return promoActive && onSale(f) ? promoPrice(sum) : sum;
  };
  const days = (f) => Math.round((estimate({ format: f, design: 'essential' }).max || 0) * 7);
  const maxSum = Math.max(...FORMATS.map(shownSum));
  const maxDays = Math.max(...FORMATS.map(days));
  const glides = Object.fromEntries(COLS.map((c) => [c, chipGlide($(`[data-vs-pick="${c}"]`, box))]));
  const live = $('[data-vs-live]', box);
  const only = $('[data-vs-only]', box);
  const variant = (cell) => (cell ? $('[data-vs-f]:not([hidden])', cell) : null);
  const said = (cell) => (variant(cell)?.textContent || '').replace(/\s+/g, ' ').trim();
  const draw = (c, f, from = null) => {
    for (const cell of $$(`[data-vs-col="${c}"]`, box)) for (const v of $$('[data-vs-f]', cell)) v.hidden = v.dataset.vsF !== f;
    const input = $(`input[name="vs-${c}"][value="${f}"]`, box);
    if (input) input.checked = true;
    glides[c]?.place(input?.closest('.st-vs__chip'), from === null || !motion);
    const head = $(`.st-vs__c--head[data-vs-col="${c}"]`, box);
    $('[data-vs-bar="sum"]', head)?.style.setProperty('--w', (shownSum(f) / maxSum).toFixed(3));
    $(`[data-vs-row="launch"] [data-vs-col="${c}"] [data-vs-bar="days"]`, box)?.style.setProperty('--w', (days(f) / maxDays).toFixed(3));
    // the sum rolls from the one this column showed before, as the calculator's does
    const shown = variant(head);
    const now = shown && ($('.st-promo-now', shown) || $('[data-fprice]', shown));
    if (now && from && motion) {
      rollNumber(now, money(shownSum(from)));
      rollNumber(now, money(shownSum(f)), { roll: true, ...QUICK });
    }
    $(`[data-vs-go="${c}"]`, box)?.setAttribute('aria-label', `${formatName(f)}: ${t('sites.mini.go', 'порахувати в калькуляторі')}`);
  };
  const compare = () => {
    for (const row of $$('[data-vs-row]', box)) {
      const [a, b] = COLS.map((c) => said($(`[data-vs-col="${c}"]`, row)));
      row.classList.toggle('is-same', !!a && a === b);
    }
    // the dearer of the two says by how much
    for (const c of COLS) {
      const chip = $(`[data-vs-delta="${c}"]`, box);
      const more = shownSum(pick[c]) - shownSum(pick[other(c)]);
      if (!chip) continue;
      chip.hidden = more <= 0;
      if (more > 0) chip.textContent = t('sites.vs.dear', '+{sum}').replace('{sum}', money(more));
    }
    if (live) live.textContent = t('sites.vs.live', '{a} · {b}').replace('{a}', formatName(pick.a)).replace('{b}', formatName(pick.b));
  };
  for (const c of COLS) draw(c, pick[c]);
  compare();
  box.addEventListener('change', (e) => {
    if (e.target === only) {
      box.classList.toggle('is-only', only.checked);
      return;
    }
    const input = e.target.closest('input[name^="vs-"]');
    if (!input) return;
    const c = input.name.slice(3);
    const f = input.value;
    const was = pick[c];
    if (!COLS.includes(c) || f === was) return;
    // the other column shows it: the two swap
    if (f === pick[other(c)]) {
      pick[other(c)] = was;
      draw(other(c), was, f);
    }
    pick[c] = f;
    draw(c, f, was);
    compare();
  });
  const swap = $('[data-vs-swap]', box);
  swap?.addEventListener('click', () => {
    const { a, b } = pick;
    pick.a = b;
    pick.b = a;
    draw('a', b, a);
    draw('b', a, b);
    compare();
    if (motion) swap.querySelector('svg')?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  });
  box.addEventListener('click', (e) => {
    const go = e.target.closest('[data-vs-go]');
    if (!go) return;
    setFormat(pick[go.dataset.vsGo], 'versus');
    $('#kalkuliator')?.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'start' });
  });
}

/* The control a person pressed stays where it is on screen while the page above it changes height. The browser's own
   scroll anchoring is off for that one change, so only one of the two moves the page. Call it before the change and
   the function it returns after it (2 Dec 2026, see the calculator's format below) */
function holdPlace(el) {
  if (!el) return null;
  const root = document.documentElement;
  const top = el.getBoundingClientRect().top;
  root.style.overflowAnchor = 'none';
  return () => {
    const moved = el.getBoundingClientRect().top - top;
    if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: 'instant' });
    requestAnimationFrame(() => { root.style.overflowAnchor = ''; });
  };
}

function setFormat(f, source = '') {
  if (!FORMATS.includes(f)) return;
  const input = $(`input[name="calc-format"][value="${f}"]`);
  if (input) input.checked = true;
  if (source && f !== state.format) chosen(f, source);
  state.format = f;
  renderCalc(true);
  syncTabs();
}

function initCalc() {
  const form = $('[data-calc]');
  if (!form) return;
  form.addEventListener('submit', (e) => e.preventDefault());
  const seg = $('[data-seg]', form);
  const preview = mountSamples();
  samplesApi = preview;
  const out = {
    weeks: $('[data-calc-weeks]', form),
    name: $('[data-calc-name]', form),
    extra: $('[data-calc-extra]', form),
    price: $('[data-calc-price]', form),
    pay: $$('[data-pay]', form),
    inc: $('[data-calc-inc]', form),
    live: $('[data-calc-live]', form),
    send: $('[data-calc-send]', form),
    here: $('[data-here]', form),
    bar: { price: $('[data-sumbar-price]'), weeks: $('[data-sumbar-weeks]') },
  };
  const item = (key) => strings?.items?.[key];
  const list = (key, dictPrefix, n) => item(key)?.[1] ?? Array.from({ length: n }, (_, i) => t(`${dictPrefix}.${i + 1}`, '')).filter(Boolean);
  const name = (key, dictKey) => item(key)?.[0] ?? t(dictKey, '');
  const mark = (key, dictKey) => strings?.preview?.marks?.[key] ?? t(dictKey, '');

  const compute = () => {
    const est = estimate(state);
    const row = TABLE[state.format];
    const fName = formatName(state.format);
    // (owner, 15 Oct: one design level only; the samples are the design the price buys)
    const extras = [];
    const lines = [`${fName} — ${money(row.price)}`];
    const groups = [[`${fName} · ${money(row.price)}`, $$(`[data-inc="${state.format}"] > li`).map(incLine)]];
    if (state.motion) {
      extras.push(mark('motion', 'sites.mark.motion'));
      const n = name('advancedMotion', 'sites.o.motion');
      lines.push(`${n} — +${money(row.motion[0])}`);
      groups.push([`${n} · +${money(row.motion[0])}`, list('advancedMotion', 'sites.inc.motion', 3)]);
    }
    if (state.three) {
      extras.push(mark('threeD', 'sites.mark.3d'));
      const n = name('threeDHero', 'sites.o.3d');
      lines.push(`${n} — +${money(TABLE.three[0])}`);
      groups.push([`${n} · +${money(TABLE.three[0])}`, list('threeDHero', 'sites.inc.3d', 3)]);
    }
    if (state.second) {
      extras.push(mark('lang2', 'sites.mark.lang'));
      const n = name('secondLanguage', 'sites.o.lang');
      lines.push(`${n} — +${money(row.lang[0])}`);
      groups.push([`${n} · +${money(row.lang[0])}`, list('secondLanguage', 'sites.inc.lang', 3)]);
    }
    const weeks = weeksText(est.min, est.max);
    // (the request says the sale's sum, the template its own: it is out of the sale)
    const leadPrice = promoActive && onSale(state.format) ? `${money(promoPrice(est.sum))} (−50%, ${money(est.sum)})` : money(est.sum);
    lines.push(`${t('sites.calc.total', 'Разом')} — ${leadPrice} ${text('sites.once', 'разово')}, ${weeks}`);
    return { ...est, title: fName, extras, lines, groups, weeks, priceText: money(est.sum), leadPrice };
  };

  let last = '';
  let lastSum = null;
  const tplBox = $('[data-pv-tpl]', form);
  const pvHost = $('[data-pv]', form);
  const pvEnd = $('.st-pv .st-stage__end', form);
  const threeInput = $('input[data-opt="three"]', form);
  const no3d = $('[data-no3d]', form);
  renderCalc = (roll = false) => {
    // «Шаблон» (the owner's spec, 1 Dec 2026): 3D is the landing's (the card says so), so it is off and cannot be chosen
    const tpl = state.format === 'template';
    if (threeInput) {
      if (tpl && threeInput.checked) { threeInput.checked = false; state.three = false; }
      threeInput.disabled = tpl;
      threeInput.closest('label')?.classList.toggle('is-off', tpl);
    }
    if (no3d) no3d.hidden = !tpl;
    const r = compute();
    // the change itself, beside the number («+$400»). It counts the sum the person sees: during the sale a format on sale
    // shows its sale sum and the template its own (promoCalc). The full sums said «−$500» for $350 → $200 (seen in the
    // walk-through video, 2 Dec 2026). (The lap of light round the card on every change went the same day, Emil
    // Kowalski's remove-animations at the owner's word: decoration on a frequent action; the chip and the rolling sum
    // carry the change. The lap on the card's first sight stays, beamOnView)
    const shown = promoActive && onSale(state.format) ? promoPrice(r.sum) : r.sum;
    if (roll && motion && lastSum !== null && shown !== lastSum) {
      const d = shown - lastSum;
      deltaChip(out.price.parentElement, `${d > 0 ? '+' : '−'}${money(Math.abs(d))}`, { up: d > 0 });
    }
    const prevShown = lastSum;
    lastSum = shown;
    // the choices' own state
    const fi = $$('input[name="calc-format"]', seg).findIndex((input) => input.value === state.format);
    seg.style.setProperty('--i', String(Math.max(0, fi)));
    for (const label of $$('.st-seg__o, .st-add', form)) label.classList.toggle('is-on', $('input', label).checked);
    // the prices that depend on the format
    const row = TABLE[state.format];
    const optPrice = { design: row.design[0], motion: row.motion[0], three: TABLE.three[0], lang: row.lang[0] };
    for (const el of $$('[data-oprice]', form)) {
      const price = optPrice[el.dataset.oprice];
      if (promoActive && price && onSale(state.format)) el.innerHTML = `+${promoPair(money(price), money(promoPrice(price)))}`;
      else el.textContent = `+${money(price)}`;
    }
    // the sample site of this format and design, with the extras on it
    // the template has no sample of ours: block 2's two client sites stand in its place (and the made-up note goes)
    if (tplBox) tplBox.hidden = !tpl;
    if (pvHost) pvHost.hidden = tpl;
    if (pvEnd) pvEnd.hidden = tpl;
    if (!tpl) preview?.update({
      // (owner, 14 Oct: animation is in every format's price: every sample moves)
      format: state.format, design: state.design, variant: state.variant, advancedMotion: true, threeDHero: state.three,
      secondLanguage: state.second, growth: 'none', adsManagement: false, automation: 'none',
    });
    // the sum («Лендінг · дизайн під ваш бренд»: the owner, 26 Nov 2026, for every format)
    out.name.textContent = `${r.title} · ${tpl ? t('sites.calc.tpl', 'ваш логотип, кольори й фото') : t('sites.calc.design', 'дизайн під ваш бренд')}`;
    out.extra.hidden = !r.extras.length;
    out.extra.textContent = r.extras.join(', ');
    // during the sale the plain sum stands struck under a format on sale and shows again for the template: its roll
    // starts from the sale sum the person saw, not from the struck full one (a «$700» flashed on the way to $200)
    if (roll && motion && promoActive && tpl && prevShown !== null && out.price.classList.contains('is-was')) {
      rollNumber(out.price, money(prevShown));
      if (out.bar.price) rollNumber(out.bar.price, money(prevShown));
    }
    const anims = rollNumber(out.price, r.priceText, { roll: roll && motion, ...QUICK });
    promoCalc(r.sum, state.format);
    // the payments under the sum (the owner, 30 Nov 2026): a company site and a shop in three, a landing in two
    // (the template in two halves, the owner's spec, 1 Dec 2026)
    const pay = tpl ? 'half' : state.format === 'corporate' || state.format === 'ecommerce' ? 'three' : 'two';
    for (const el of out.pay) el.hidden = el.dataset.pay !== pay;
    if (out.bar.price) rollNumber(out.bar.price, r.priceText, { roll: roll && motion, ...QUICK });
    void anims;
    if (out.weeks.textContent !== r.weeks) {
      out.weeks.textContent = r.weeks;
      if (out.bar.weeks) out.bar.weeks.textContent = r.weeks;
      // (opacity only, 150 ms: a frequent change; it rose 8 px over 380 ms until 2 Dec 2026, remove-animations)
      if (roll && motion) out.weeks.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 150, easing: EASE });
    }
    out.inc.replaceChildren(...r.groups.map(([title, items]) => {
      const box2 = document.createElement('div');
      const h = Object.assign(document.createElement('p'), { className: 'ai-calc__inc-h', textContent: title });
      const ul = document.createElement('ul');
      ul.append(...items.map((line) => {
        const li = document.createElement('li');
        if (Array.isArray(line)) li.append(line[0], Object.assign(document.createElement('small'), { className: 'st-inc__note', textContent: line[1] }));
        else li.textContent = line;
        return li;
      }));
      box2.append(h, ul);
      return box2;
    }));
    if (out.here) out.here.hidden = !(motion && state.three);
    const key = `${r.title}|${r.extras.join()}|${r.priceText}|${r.weeks}`;
    if (key !== last) {
      out.live.textContent = last ? `${r.title}${r.extras.length ? `, ${r.extras.join(', ')}` : ''}: ${r.priceText}, ${r.weeks}` : '';
      last = key;
    }
    syncHow(roll);
    return r;
  };

  form.addEventListener('change', (e) => {
    const input = e.target;
    // (the request's field in the sum card changes nothing in the sum)
    if (input.closest('[data-calc-lead]')) return;
    // a format: the segment stays where it was pressed. Block 2's card above follows the format, and «Шаблон» keeps
    // its own height (evenStages), sometimes with its compare table open: the page moved by 100 to 1 500 px (seen in the
    // walk-through video for the owner, 2 Dec 2026). Chrome's scroll anchoring caught it only now and then, because its anchor was often inside
    // the sample the template hides; Safari has no scroll anchoring at all
    const hold = input.name === 'calc-format' ? holdPlace(input.closest('[data-seg]')) : null;
    if (input.name === 'calc-format') {
      if (input.value !== state.format) chosen(input.value, 'calc');
      state.format = input.value;
      syncTabs();
    } else if (input.dataset.opt === 'motion') {
      state.motion = input.checked;
    } else if (input.dataset.opt === 'three') {
      state.three = input.checked;
    } else if (input.dataset.opt === 'lang') {
      state.second = input.checked;
    }
    renderCalc(true);
    hold?.();
  });
  // keyboard focus on a hidden input shows on its card
  for (const input of $$('input', form)) {
    const label = input.closest('label');
    if (!label) continue;
    input.addEventListener('focus', () => label.classList.toggle('is-focus', input.matches(':focus-visible')));
    input.addEventListener('blur', () => label.classList.remove('is-focus'));
  }

  renderCalc(false);

  calcPlan = () => {
    const r = renderCalc(false);
    return {
      summary: [r.title, r.extras.join(', '), `${r.leadPrice} ${text('sites.once', 'разово')}`, r.weeks].filter(Boolean).join(' · '),
      details: r.lines.join('\n'),
    };
  };
  // «Обговорити проєкт» (a link now, under the request): to the form at the foot of the page, the sum in its plan box
  out.send.addEventListener('click', (e) => {
    e.preventDefault();
    const { summary, details } = calcPlan();
    const pick = lead.picks?.find((p) => p.dataset.pick === state.format);
    pressPick(pick || null);
    setAttached(summary, details);
    goToForm(byKeys(e));
  });
}

/* ---------- 3 · the request in the sum card (the owner, 26 Nov 2026: «Заявка прямо в калькуляторі»): a phone or a
   Telegram name, checked as the form checks its contact; sent through the form's own handler (lead-form.js sendLead)
   to the same chat, with the form's hidden fields: the language, the task, what was counted and its lines, the bots'
   trap; GA4 counts it as lead_form, form_name calculator. The thanks takes the form's place ---------- */
function initCalcLead() {
  const box = $('[data-calc-lead]');
  if (!box) return;
  const field = box.elements.contact;
  const err = $('.st-lead__err', box);
  const fail = $('[data-lead-fail]', box);
  const failServer = $('[data-lead-fail-server]', box);
  const done = $('[data-lead-done]', box);
  const submit = $('button[type="submit"]', box);
  let touched = false;
  const mark = () => {
    const ok = contactOk(field.value);
    err.hidden = ok;
    if (ok) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', 'true');
    return ok;
  };
  field.addEventListener('blur', () => {
    if (field.value.trim()) touched = true;
    if (touched) mark();
  });
  field.addEventListener('input', () => {
    if (touched && contactOk(field.value)) mark();
  });
  box.addEventListener('submit', async (e) => {
    e.preventDefault();
    touched = true;
    if (!mark()) {
      field.focus();
      return;
    }
    if (submit.disabled) return; // already on its way: a second tap doesn't send it twice
    const { summary, details } = calcPlan();
    box.elements.lang.value = document.documentElement.lang === 'ru' ? 'ru' : 'uk';
    box.elements.package.value = summary;
    box.elements.details.value = details;
    fail.hidden = true;
    failServer.hidden = true;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    try {
      await sendLead(box, !motion);
      // a lead the server took counts in Google Analytics (production only); a bot's (the hidden fax filled) nowhere
      if (!box.elements.fax.value) window.ecloTrackLead?.('calculator');
      box.classList.add('is-sent');
      done.hidden = false;
      done.focus();
    } catch (error) {
      console.warn('[calculator] the request was not sent.', error);
      const message = error?.server ? failServer : fail;
      message.hidden = false;
      message.focus();
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
    }
  });
}

/* ---------- 1 · «Отримати ціну й терміни» (the owner, 30 Nov 2026): the pill opens in place into one field, a phone or
   a Telegram name, as wide as the facts (sites-hero.css: it grows out of the pill's width, --from). A send that is
   empty, or not a phone or a Telegram name, keeps the cursor there with an ember frame and «Напишіть номер або @нік»
   (an empty form was a dead end for a visitor); the thanks take the field's place. The request goes as the
   calculator's does (api/lead, form «hero»; ecloTrackLead('hero')). Esc in an empty field closes it back into the
   pill. While the pill is on screen the dock's «Подзвонити» steps back to the dark of Telegram and Viber
   (sites-hero.css: html.st-ask-in), so one ember button reads as the one to press ---------- */
function initAsk() {
  for (const box of $$('[data-ask]')) askBox(box);
}
function askBox(box) {
  // its name for the studio's chat and for Google Analytics: hero, template … (components/sites/Ask)
  const name = box.elements.form?.value || 'hero';
  const open = $('[data-ask-open]', box);
  const field = box.elements.contact;
  const err = $('.st-ask__err[id]', box);
  const fail = $('[data-ask-fail]', box);
  const done = $('[data-ask-done]', box);
  const go = $('.st-ask__go', box);
  if (!open || !field || !err || !go) return;
  const shut = () => {
    box.classList.remove('is-open');
    open.setAttribute('aria-expanded', 'false');
    err.hidden = true;
    field.removeAttribute('aria-invalid');
  };
  open.addEventListener('click', () => {
    box.style.setProperty('--from', `${open.offsetWidth}px`);
    box.classList.add('is-open');
    open.setAttribute('aria-expanded', 'true');
    field.focus({ preventScroll: true });
  });
  field.addEventListener('input', () => {
    if (err.hidden || !contactOk(field.value)) return;
    err.hidden = true;
    field.removeAttribute('aria-invalid');
  });
  field.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || field.value.trim()) return;
    shut();
    open.focus();
  });
  // (the first screen's only: while its pill is in sight the dock's «Подзвонити» steps back)
  if (name === 'hero' && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => {
      document.documentElement.classList.toggle('st-ask-in', es[es.length - 1].isIntersecting);
    }).observe(box);
  }
  box.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!box.classList.contains('is-open')) return;
    if (!contactOk(field.value)) {
      err.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      return;
    }
    if (go.disabled) return; // already on its way: a second tap doesn't send it twice
    box.elements.lang.value = document.documentElement.lang === 'ru' ? 'ru' : 'uk';
    fail.hidden = true;
    go.disabled = true;
    go.setAttribute('aria-busy', 'true');
    try {
      await sendLead(box, !motion);
      // a lead the server took counts in Google Analytics (production only); a bot's (the hidden fax filled) nowhere
      if (!box.elements.fax.value) window.ecloTrackLead?.(name);
      box.classList.add('is-sent');
      done.hidden = false;
      done.focus({ preventScroll: true });
    } catch (error) {
      console.warn(`[${name}] the request was not sent.`, error);
      fail.hidden = false;
      fail.focus({ preventScroll: true });
    } finally {
      go.disabled = false;
      go.removeAttribute('aria-busy');
    }
  });
}

/* ---------- 2 · «Шаблон чи свій дизайн» (the owner's spec, 1 Dec 2026, stage 2): the link under the template's stage
   and under the landing's opens that stage's table across it (the button says so; a second press closes it). Each
   opening counts as compare_open {from}; the table's two ways to ask are the page's one-field requests (initAsk). When
   the table starts below the screen, the page brings its top into sight under the header ---------- */
function initCompare() {
  for (const btn of $$('[data-cmp-open]')) {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) continue;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      if (!open) return;
      try { window.ecloTrack?.('compare_open', { from: btn.dataset.cmpOpen }); } catch { /* the table opens anyway */ }
      requestAnimationFrame(() => {
        const top = panel.getBoundingClientRect().top;
        if (top > window.innerHeight - 140) window.scrollBy({ top: top - 96, behavior: motion ? 'smooth' : 'instant' });
      });
    });
  }
}

/* ---------- 2 · «Шаблон»'s two client sites (the owner, 1 Dec 2026: Volter and Airfrost, «один ценой сегмент»): one at
   a time, the same one in block 2 and in the calculator; «Відкрити сайт ↗» (a new tab) counts as example_open ---------- */
function initExamples() {
  const boxes = $$('[data-ex]');
  if (!boxes.length) return;
  const show = (k) => {
    for (const box of boxes) {
      for (const item of $$('[data-ex-item]', box)) item.hidden = item.dataset.exItem !== k;
      for (const b of $$('[data-ex-show]', box)) b.setAttribute('aria-pressed', String(b.dataset.exShow === k));
    }
  };
  // (8 Dec 2026, the owner: «баг на аирфрост при подкрутке») Safari paints a big picture only once it has decoded it, so
  // the site just switched to stood black for a moment (sites.css: the blurred first screens under them now). Both
  // sites' pictures load and decode before they are asked for, in each frame that is shown (block 2's stage or the
  // calculator's; a phone has no block 2, so none of its pictures): once that frame is within a screen and a half, and
  // a site's as the pointer, a finger or the keyboard reaches its switch. (Through stillFormat: block 2's stills get
  // their address there first, in initTabs)
  const warmed = new WeakMap();
  const warm = (box, k) => {
    const done = warmed.get(box) || new Set();
    warmed.set(box, done);
    if (done.has(k)) return;
    done.add(k);
    void stillFormat.then(() => {
      for (const img of $$(`[data-ex-item="${k}"] img`, box)) {
        img.loading = 'eager';
        if (img.getAttribute('src')) img.decode?.().catch(() => {});
      }
    });
  };
  const near = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      near.unobserve(e.target);
      for (const b of $$('[data-ex-show]', e.target)) warm(e.target, b.dataset.exShow);
    }
  }, { rootMargin: '150% 0px' });
  for (const box of boxes) {
    near.observe(box);
    for (const b of $$('[data-ex-show]', box)) {
      for (const type of ['pointerenter', 'pointerdown', 'focus']) b.addEventListener(type, () => warm(box, b.dataset.exShow), { passive: true });
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-pressed') === 'true') return;
        show(b.dataset.exShow);
        // block 2's frame tours the site just shown, from its top (the calculator's shows the first screen only)
        const scene = scenes.find((s) => s.el.dataset.scene === 'stage-tpl');
        if (scene && !scene.el.closest('.st-stage')?.hidden) { finish(scene); setTimeout(() => request(scene, true), 80); }
      });
    }
    for (const a of $$('[data-ex-open]', box)) {
      a.addEventListener('click', () => {
        try { window.ecloTrack?.('example_open', { format: 'template', target: a.dataset.exOpen }); } catch { /* the link opens anyway */ }
      });
    }
  }
}

/* ---------- 2 · «На весь екран» (the owner, 3 Dec 2026: «во втором блоке функцию открыть на весь экран, как на моб, так
   и на десктопе»). Block 2's four formats: their live sample, the calculator's own (sites-pv openFull), on the whole
   screen; the stage's button or a click on its computer frame. The page's format is the stage's already (one choice) ---------- */
function initFull() {
  const open = (f) => {
    if (!samplesApi?.canFull?.()) return;
    if (state.format !== f) setFormat(f, 'full');
    samplesApi.openFull();
  };
  const buttons = $$('[data-full]');
  // (no live sample: the sample module did not load) the buttons go
  if (!samplesApi?.openFull) {
    for (const b of buttons) b.hidden = true;
    return;
  }
  for (const b of buttons) b.addEventListener('click', () => open(b.dataset.full));
  for (const stage of $$('.st-stage[data-fmt]')) {
    const f = stage.dataset.fmt;
    if (f === 'template') continue;
    const desk = $('.st-stage__art .st-dev__desk', stage);
    if (!desk) continue;
    desk.classList.add('is-open-full');
    // (the button in the frame's bar opens it itself)
    desk.addEventListener('click', (e) => { if (!e.target.closest('[data-full]')) open(f); });
  }
}

/* ---------- the client sites on the whole screen (Examples.tsx FullView, 3 Dec 2026): the site the switch shows, its own
   tiles (a phone's on a phone, a computer's on a computer, «Комп’ютер / Телефон» to change), scrolled by the visitor;
   each tile's size is set before it loads, so nothing jumps, and the tiles past the first two load as they come near.
   The dialog moves to <body> while open (the calculator's block may be one the browser skips drawing while far away)
   and back after; the page under it holds still (Lenis stopped, html.pv-full) ---------- */
function initFullView() {
  const dlg = $('[data-fs]');
  const openers = $$('[data-fs-open]');
  if (!dlg || typeof dlg.showModal !== 'function') {
    for (const b of openers) b.hidden = true;
    return;
  }
  const vp = $('[data-fs-vp]', dlg);
  const page = $('[data-fs-page]', dlg);
  const views = $$('[data-fs-view]', dlg);
  const TILE = { m: [780, 1950], d: [1440, 1500] };
  let item = null;
  let view = 'd';
  let home = null;
  let back = null;
  const fill = () => {
    const [n, total] = (item.dataset[view === 'm' ? 'fsM' : 'fsD'] || '').split(',').map(Number);
    const [w, h] = TILE[view];
    if (!n || !total) return;
    page.dataset.view = view;
    page.setAttribute('role', 'img');
    page.setAttribute('aria-label', `${item.dataset.fsName} · ${item.dataset.fsHost}`);
    page.replaceChildren(...Array.from({ length: n }, (_, k) => {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.loading = k < 2 ? 'eager' : 'lazy';
      img.width = w;
      img.height = k < n - 1 ? h : total - h * (n - 1);
      img.src = `${item.dataset.fsBase}-${view}-${k}.webp`;
      return img;
    }));
    for (const b of views) b.setAttribute('aria-pressed', String(b.dataset.fsView === view));
    vp.scrollTop = 0;
  };
  const close = () => {
    if (!dlg.open) return;
    const done = () => {
      dlg.close();
    };
    if (motion) dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }).onfinish = done;
    else done();
  };
  dlg.addEventListener('close', () => {
    root.classList.remove('pv-full');
    getLenis()?.start();
    page.replaceChildren();
    if (home) { home.replaceWith(dlg); home = null; }
    back?.focus({ preventScroll: true });
    back = null;
  });
  // Esc: the closing above, not the browser's instant one
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  $('[data-fs-close]', dlg)?.addEventListener('click', close);
  for (const b of views) b.addEventListener('click', () => {
    if (b.dataset.fsView === view) return;
    view = b.dataset.fsView;
    fill();
  });
  const open = (box, from) => {
    item = $('.st-ex__item:not([hidden])', box);
    if (!item) return;
    back = from;
    $('[data-fs-name]', dlg).textContent = item.dataset.fsName;
    $('[data-fs-host]', dlg).textContent = item.dataset.fsHost;
    for (const a of $$('[data-fs-site]', dlg)) a.href = item.dataset.fsUrl;
    // a phone (and a phone on its side) sees the phone's page; a computer or a tablet the computer's, the phone's a tap away
    view = phoneLayoutMQ.matches ? 'm' : 'd';
    fill();
    if (dlg.parentElement !== document.body) {
      home = document.createComment('st-fs');
      dlg.before(home);
      document.body.append(dlg);
    }
    root.classList.add('pv-full');
    getLenis()?.stop();
    dlg.showModal();
    vp.focus({ preventScroll: true });
    if (motion) dlg.animate([{ opacity: 0, transform: 'scale(0.985)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    try { window.ecloTrack?.('example_open', { format: 'template', target: `${item.dataset.exItem}-full` }); } catch { /* the view opens anyway */ }
  };
  for (const b of openers) b.addEventListener('click', () => open(b.closest('[data-ex]'), b));
  // a click on the frames does the same
  for (const frame of $$('[data-fs-frame]')) {
    frame.classList.add('is-open-full');
    frame.addEventListener('click', () => open(frame.closest('[data-ex]'), $('[data-fs-open]', frame.closest('[data-ex]'))));
  }
}

/* ---------- the phone's «Як працюємо» path (the owner, 3 Dec 2026: «блок 2 на моб очень слабо сделан»): each step
   lights as it comes up past the lower part of the screen, the ember line runs down to its dot and its time counts up
   from zeros (React Bits' Count Up, the page's own roll). A step once lit stays lit; one further down lights the ones
   above it too. Without motion (or a phone that asks for less) the path is all there at once, as the markup has it ---------- */
function initPath() {
  const box = $('[data-path]');
  if (!box || !isShown(box)) {
    // (a computer: the phone's block is not shown; it is armed if the screen ever narrows to a phone's)
    if (box && !box.dataset.pathWait) {
      box.dataset.pathWait = '';
      phoneLayoutMQ.addEventListener('change', () => { if (phoneLayoutMQ.matches) requestAnimationFrame(initPath); }, { once: true });
    }
    return;
  }
  if (box.dataset.pathOn !== undefined) return;
  box.dataset.pathOn = '';
  const list = $('.st-path__list', box);
  const steps = $$('[data-path-step]', box);
  if (!list || steps.length < 2) return;
  let ys = [];
  // (no motion: the line full and every step lit, as the markup has them)
  const armed = motion && typeof IntersectionObserver === 'function';
  let lit = armed ? -1 : steps.length - 1;
  const fillTo = (i) => {
    const len = ys[ys.length - 1] - ys[0];
    list.style.setProperty('--p', len > 0 && i >= 0 ? ((ys[i] - ys[0]) / len).toFixed(4) : '0');
  };
  const measure = () => {
    const base = list.getBoundingClientRect().top;
    ys = steps.map((s) => {
      const d = $('.st-path__dot', s).getBoundingClientRect();
      return d.top + d.height / 2 - base;
    });
    list.style.setProperty('--from', `${ys[0]}px`);
    list.style.setProperty('--len', `${ys[ys.length - 1] - ys[0]}px`);
    fillTo(lit);
  };
  measure();
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => measure()).observe(list);
  if (!armed) return;
  for (const n of $$('[data-path-n]', box)) n.dataset.text = n.textContent;
  box.classList.add('is-armed');
  fillTo(lit);
  const light = (i) => {
    if (i <= lit) return;
    for (let k = lit + 1; k <= i; k++) {
      const s = steps[k];
      s.classList.add('is-on');
      const n = $('[data-path-n]', s);
      const text = n?.dataset.text || '';
      if (n && /\d/.test(text)) {
        rollNumber(n, text.replace(/\d/g, '0'));
        rollNumber(n, text, { roll: true, duration: 520, step: 60 });
      }
    }
    lit = i;
    fillTo(lit);
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      light(steps.indexOf(e.target));
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -30% 0px' });
  steps.forEach((s) => io.observe(s));
}

/* ---------- 1 → 2: the first screen's prices and its sample site open their format in block 2 (the owner, 30 Nov
   2026). Their href is the format's tab (#fmt-tab-…), so without scripts, or opened in a new tab, the page still lands
   there (arrive) ---------- */
function initFormatLinks() {
  for (const a of $$('[data-fmt-link]')) {
    a.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setFormat(a.dataset.fmtLink, 'hero');
      formatsPlace()?.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'start' });
    });
  }
}

/* ---------- 3 · the sample sites: the main page's configurator samples (js/sites-pv.js and its modules, copied):
   one business per format, Базовий and Авторський each its own site, the extras visible on it. The cube's stills come
   from the main page's /img/cfg/ ---------- */
const PV_ASSETS = {
  cube: {
    light: ['/img/cfg/cube-light-320.webp', '/img/cfg/cube-light-640.webp'],
    dark: ['/img/cfg/cube-dark-320.webp', '/img/cfg/cube-dark-640.webp'],
  },
  cubesLight: '/img/cfg/cubes-light.webp',
  cubesDark: '/img/cfg/cubes-dark.webp',
};
let pvModule = null;
/** the calculator's live sample (its update, its whole screen), for block 2's «На весь екран» */
let samplesApi = null;
function mountSamples() {
  const host = $('[data-pv]');
  if (!host || !pvModule || !strings) return null;
  try {
    // (a slow computer, html.is-lite: the sample site holds still, its entrances and loops are not needed to read it)
    return pvModule.mountPreview(host, { t: strings, lang: lang(), assets: PV_ASSETS, reducedMotion: !motion || document.documentElement.classList.contains('is-lite'), phone: phoneMQ.matches, labels: { take: t('sites.pv.take', 'Гортайте й натискайте самі'), auto: t('sites.pv.auto', 'Автопрокрутка'), full: t('sites.pv.full', 'На весь екран'), close: t('sites.pv.close', 'Закрити') }, full: true, onFull: (on) => { const l = getLenis(); if (on) l?.stop(); else l?.start(); } });
  } catch (error) {
    console.warn('[samples] the sample sites are not available.', error);
    host.closest('[data-pv-box]')?.setAttribute('hidden', '');
    return null;
  }
}

/* ==========================================================================
   2 · the showroom: four tabs (all four prices at once) and one stage. The chosen format is the page's one choice: the
   same as block 3's segment. A tab shown again plays its stage again (the person asked for it)
   ========================================================================== */
function initTabs() {
  const room = $('[data-room]');
  if (!room) return;
  const buttons = $$('.st-rail__t', room);
  const stageOf = (f) => $(`.st-stage[data-fmt="${f}"]`, room);
  // (15 Oct) phones take the 600-px copies of the page-long stills (…-s.webp). The stills carry their address in
  // data-src (the dictionary's, per language) and get it here, so a phone never starts the big copy first (the phone
  // audit: the first still came twice, 0.5 MB more, 1.3 MB in Russian). (QA 19 Oct, S-20) So do narrow tablets and
  // phones on their side, up to 860 px: the same copies, the open format's first, another's as its tab is pressed
  const phone = narrowMQ.matches;
  void stillFormat.then((format) => {
    for (const img of $$('.st-dev__img[data-src]', room)) {
      const desk = img.closest('.st-dev__desk');
      const still = phone && desk ? img.dataset.src.replace(/\.webp$/, '-s.webp') : img.dataset.src;
      img.src = still.replace(/\.webp$/, `.${format}`);
    }
  });
  // the open format's stills start loading once block 2 is within a screen. On a computer the other formats' follow
  // once block 2 itself shows, and a tab's own as the pointer comes onto it: all of them at block 2's approach came
  // with the page's load (block 2 is a screen down), about 1.1 MB the first screen never shows (10 Nov 2026). On a
  // phone another format's as its tab is pressed (the phone audit: all ten, 2.2 MB, came at the page's load). The
  // blurred stand-in covers the moment either way
  const stills = $$('.st-stage img:not(.st-ex__still)', room);
  const eager = (imgs) => { for (const img of imgs) img.loading = 'eager'; };
  // (the template's: only the client site its switch shows)
  const stageImgs = (f) => $$(`.st-stage[data-fmt="${f}"] img`, room).filter((img) => !img.closest('.st-ex__item[hidden]'));
  let near2 = false;
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    near.disconnect();
    near2 = true;
    eager(stageImgs(state.format));
  }, { rootMargin: '900px 0px' });
  near.observe(room);
  if (phone) {
    for (const b of buttons) b.addEventListener('pointerdown', () => { if (near2) eager(stageImgs(b.dataset.tab)); }, { passive: true });
  } else {
    const shown = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      shown.disconnect();
      eager(stills);
    });
    shown.observe(room);
    for (const b of buttons) b.addEventListener('pointerenter', () => eager(stageImgs(b.dataset.tab)), { passive: true });
  }
  // (15 Oct) Safari paints a page-long image inside a moving layer tile by tile and falls behind the scroll: the window
  // showed black, then the blurred stand-in. Each still is shown as a column of slices instead, each slice its own
  // small layer (under 2 000 device px), painted before the scroll starts; the <img> stays for decode() only. (Sliced
  // once its address is chosen: the slices draw that address)
  void stillFormat.then(() => {
    for (const img of $$('.st-dev__img', room)) sliceStill(img);
  });
  // the rulers: the pictured sample's blocks in order (the round-6 Базовий designs), Лендінг+'s extra ones marked
  for (const ol of $$('[data-ruler]', room)) {
    const plus = ol.dataset.ruler === 'landingPlus';
    const words = (k) => t(k, '').split('·').map((w) => w.trim()).filter(Boolean);
    const add = t('sites.pv.lp.n.add', '').split(',').filter(Boolean).map(Number);
    const corp = ol.dataset.ruler === 'corporate';
    const items = plus ? words('sites.pv.lp.n.all').map((w, i) => [w, add.includes(i)]) : words(corp ? 'sites.pv.c' : 'sites.pv.l.n').map((w) => [w, false]);
    ol.replaceChildren(...items.map(([w, add]) => Object.assign(document.createElement('li'), { textContent: w, className: add ? 'is-add' : '' })));
  }
  evenStages(room);
  initStagePages(room);
  let shown = state.format;
  glide = OG ? null : mountGlide($('.st-rail', room));
  let placed = false;
  syncTabs = (replay = false) => {
    for (const b of buttons) {
      const on = b.dataset.tab === state.format;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      const stage = stageOf(b.dataset.tab);
      if (stage) stage.hidden = !on;
    }
    // (a phone: the chosen format's stills, if block 2 is near)
    if (phone && near2) eager(stageImgs(state.format));
    // the black card glides to the chosen tab (placed at once the first time and without motion)
    glide?.place(buttons.find((b) => b.dataset.tab === state.format), !placed || !motion);
    placed = true;
    if (shown !== state.format || replay) {
      const from = shown;
      shown = state.format;
      if (from !== shown) stageIn(stageOf(shown), from);
      const scene = scenes.find((sc) => stageOf(state.format)?.contains(sc.el));
      if (scene) { scene.inView = true; request(scene, true); }
    }
  };
  for (const b of buttons) {
    b.addEventListener('click', () => setFormat(b.dataset.tab, 'manual'));
    b.addEventListener('keydown', (e) => {
      const i = buttons.indexOf(b);
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      const target = buttons[(to + buttons.length) % buttons.length];
      setFormat(target.dataset.tab, 'manual');
      target.focus();
    });
  }
  // «Порахувати з дизайном»: to block 3 with this format
  for (const count of $$('[data-calc-format]', room)) {
    count.addEventListener('click', () => {
      setFormat(count.dataset.calcFormat, 'manual');
      $('#kalkuliator')?.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'start' });
    });
  }
  syncTabs();
}

/* ---------- 2 · (QA 19 Oct, S-16) the four format cards one height: the tallest one's at this width, so another format
   never moves what is under the card. Measured with each card shown in turn, in one go (nothing paints between, no
   picture starts loading); again when the width changes and once the fonts are in ---------- */
function evenStages(room) {
  // («Шаблон», 1 Dec 2026, keeps its own height: its list and its two client sites are taller than the four formats',
  // and the four keep the height they had; the page moves only when the template is chosen, under the open card)
  const stages = $$('.st-stage:not(.st-stage--tpl)', room);
  if (stages.length < 2) return;
  const even = () => {
    let tallest = 0;
    // (while a hidden card is shown for the measure its pictures must not start: the stills are CSS backgrounds,
    // which a shown element fetches at once; .st-measure turns them off for that moment, sites.css)
    room.classList.add('st-measure');
    for (const stage of stages) {
      const hidden = stage.hidden;
      stage.style.minHeight = '';
      stage.hidden = false;
      tallest = Math.max(tallest, stage.getBoundingClientRect().height); // (fractional: equal to the tallest to the subpixel)
      stage.hidden = hidden;
    }
    room.classList.remove('st-measure');
    for (const stage of stages) stage.style.minHeight = `${tallest}px`;
  };
  even();
  let width = window.innerWidth;
  let timer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(even, 150);
  });
  document.fonts?.ready.then(even);
}

/* ---------- 2 · a format chosen: its stage's words come in (the title out of its mask, the ticks one by one as
   AnimatedList, the price's digits rolling from the last format's as Counter), its picture rises. Only when the stage
   is on screen (block 3's segment changes it off screen too) ---------- */
let stageFx = [];
function stageIn(stage, from) {
  stageFx.forEach((a) => a.cancel());
  stageFx = [];
  if (!motion || !stage) return;
  const r = stage.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  const add = (...a) => stageFx.push(...a);
  // a format switch is a frequent action (2 Dec 2026, Emil Kowalski's remove-animations at the owner's word): the new
  // stage fades in as one, 150 ms. Its choreography went: the lines rising one after another over 640 ms each, the
  // title's 950 ms slide, the three list lines in a row, the picture's 760 ms rise
  add(stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: EASE }));
  // the price rolls from the last format's: a real change of value on the person's own action
  const price = $('.st-stage__price [data-fprice]', stage);
  if (price) {
    const to = money(estimate({ format: stage.dataset.fmt, design: 'essential' }).sum);
    const was = FORMATS.includes(from) ? money(estimate({ format: from, design: 'essential' }).sum) : '';
    const lined = was && [...was].length === [...to].length && [...was].every((c, i) => /\d/.test(c) === /\d/.test(to[i]));
    if (lined) {
      rollNumber(price, was);
      add(...rollNumber(price, to, { roll: true, ...QUICK }));
    } else rollNumber(price, to);
  }
}

/* ---------- 4 · «Як працюємо»: the board (js/sites-fx-how.js); the time from the first call to the launch for a format:
   the engine's weeks, the same estimate as block 3 (with its 3D and second language when that format is block 3's);
   a 4-option switch that starts on block 3's format, follows it until the visitor uses it, and never changes block 3.
   «Обговорити проєкт» goes to the form; if this switch was used and the form has nothing attached yet, it attaches
   that format (a block-3 calculation is never overwritten) ---------- */
function initHow() {
  mountHow({ motion: motion && !OG });
  const seg = $('[data-how-seg]');
  const out = $('[data-how-weeks]');
  if (!seg || !out) return;
  const add = $('[data-how-add]');
  const calcNote = $('[data-how-calc]');
  // (the phone audit, 15 Oct) phones hide this switch (the format is block 3's) and name the format after the label
  const fname = Object.assign(document.createElement('span'), { className: 'st-hw-time__f' });
  $('#how-time-k')?.append(fname);
  let fmt = state.format;
  let touched = false;
  let shownText = '';
  const paint = (roll) => {
    for (const o of $$('.st-hseg__o', seg)) {
      const input = $('input', o);
      input.checked = input.value === fmt;
      o.classList.toggle('is-on', input.checked);
    }
    seg.style.setProperty('--i', String(Math.max(0, FORMATS.indexOf(fmt))));
    const asCalc = fmt === state.format && (state.three || state.second);
    const est = asCalc ? estimate(state) : estimate({ format: fmt, design: 'essential' });
    const text = weeksText(est.min, est.max);
    if (text !== shownText) {
      rollNumber(out, text, { roll: roll && motion, ...QUICK });
      if (roll && motion) out.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 380, easing: EASE });
      shownText = text;
    }
    if (add) add.hidden = asCalc;
    if (calcNote) calcNote.hidden = !asCalc;
    fname.textContent = ` · ${formatName(fmt)}`;
  };
  seg.addEventListener('change', (e) => {
    if (e.target.name !== 'how-format') return;
    fmt = e.target.value;
    touched = true;
    paint(true);
  });
  for (const input of $$('input', seg)) {
    const label = input.closest('label');
    input.addEventListener('focus', () => label.classList.toggle('is-focus', input.matches(':focus-visible')));
    input.addEventListener('blur', () => label.classList.remove('is-focus'));
  }
  syncHow = (roll = false) => {
    if (!touched && state.format !== 'template') fmt = state.format;
    paint(roll);
  };
  paint(false);
  $('[data-how-cta]')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (touched && lead.pack && !lead.pack.value) pickFormat(fmt);
    goToForm(byKeys(e));
  });
}

/* ---------- ≤860: while block 3 is on screen and its sum card is not, the sum stays at hand ---------- */
function initSumbar() {
  const bar = $('[data-sumbar]');
  const block = $('#kalkuliator');
  const card = $('.st-sum');
  if (!bar || !block || !card) return;
  let inBlock = false;
  let cardSeen = false;
  const update = () => {
    const on = inBlock && !cardSeen && narrowMQ.matches && !OG;
    if (bar.classList.contains('is-on') !== on) requestAnimationFrame(nudgeToTop);
    bar.classList.toggle('is-on', on);
    bar.setAttribute('aria-hidden', String(!on));
    bar.tabIndex = on ? 0 : -1;
  };
  // «До розрахунку» leads to the request in the sum card (the owner, 26 Nov 2026), the sum above it in sight
  bar.addEventListener('click', (e) => {
    const box = $('[data-calc-lead]');
    if (!box) return;
    e.preventDefault();
    box.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'center' });
    // (from the keyboard the field takes the focus; a tap never opens the phone's keyboard by itself)
    if (byKeys(e)) setTimeout(() => box.elements.contact.focus({ preventScroll: true }), motion ? 500 : 0);
  });
  // (the top band under the header does not count: block 3's last pixels there are not «in block 3»)
  new IntersectionObserver((entries) => { inBlock = entries[entries.length - 1].isIntersecting; update(); }, { rootMargin: '-15% 0px -35% 0px' }).observe(block);
  new IntersectionObserver((entries) => { cardSeen = entries[entries.length - 1].isIntersecting; update(); }, { threshold: 0.15 }).observe(card);
  narrowMQ.addEventListener('change', update);
}
