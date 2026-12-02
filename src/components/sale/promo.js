import { PRICING, money } from '@/components/sections/pricing/configurator/engine.js';

export const PROMO_OFF = 0.5;
export const PROMO_START = Date.parse('2026-12-02T00:00:00+02:00');
export const PROMO_UNTIL = Date.parse('2026-12-08T23:59:59+02:00');
const MONEY = /\$\d+(?:[\s  ]\d{3})*/g;
/** Formats out of the sale: «Шаблон від $200» keeps its price (the owner, 2 Dec 2026: «шаблон за 200 скидок нет») */
const NO_SALE = new Set(['template']);
export const onSale = (format) => !NO_SALE.has(format);
const FORMATS = Object.entries(PRICING.formats);
const FORMAT_PRICES = new Set(FORMATS.filter(([key]) => onSale(key)).map(([, format]) => format.price).filter(Boolean));
/** Sums a text never strikes: the prices of the formats out of the sale («Сайт на шаблоні від $200» beside the sale's) */
const KEEP_PRICES = new Set(FORMATS.filter(([key]) => !onSale(key)).map(([, format]) => format.price).filter(Boolean));
/** The sites' lowest price in the sale: a format out of it at its own price, the rest at the sale's */
export const minSitePrice = () => Math.min(...FORMATS.filter(([, format]) => format.price > 0).map(([key, format]) => (onSale(key) ? promoPrice(format.price) : format.price)));
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const PROMO_EARLY = `(function(){var path=location.pathname.replace(/\\/+$/,'');var page=/^(\\/ru)?$/.test(path)?'home':/^(\\/ru)?\\/dyzain-i-saity$/.test(path)?'sites':'';var now=Date.now();if(now<${PROMO_START}||now>${PROMO_UNTIL})return;document.documentElement.dataset.sale='';if(page)document.documentElement.dataset.promo=page})()`;

export const PROMO_FILL = `(function(){var ms=Math.max(0,${PROMO_UNTIL}-Date.now()),v=[Math.floor(ms/864e5),Math.floor(ms%864e5/36e5),Math.floor(ms%36e5/6e4),Math.floor(ms%6e4/1e3)];document.querySelectorAll('[data-promo-part]').forEach(function(e){e.textContent=String(v[+e.dataset.promoPart]).padStart(2,'0')})})()`;

export function saleNow() {
  const now = Date.now();
  return now >= PROMO_START && now <= PROMO_UNTIL;
}
export const promoOn = () => typeof location !== 'undefined' && saleNow();
export const saleSum = (price) => (saleNow() ? promoPrice(price) : price);
export const promoPrice = (price) => Math.round(price * (1 - PROMO_OFF));
export const promoPair = (wasHtml, nowHtml) => '<s class="promo-was" aria-hidden="true">' + wasHtml + '</s> <b class="promo-now">' + nowHtml + '</b>';

export function applyPromoPrices(root = document) {
  for (const el of root.querySelectorAll('[data-promo-price]:not([data-promo-done])')) {
    el.dataset.promoDone = '';
    const formatsOnly = el.dataset.promoPrice === 'formats';
    el.innerHTML = escapeHtml(el.textContent).replace(MONEY, (found) => {
      const price = Number(found.replace(/\D/g, ''));
      return KEEP_PRICES.has(price) || (formatsOnly && !FORMAT_PRICES.has(price)) ? found : promoPair(found, escapeHtml(money(promoPrice(price))));
    });
  }
}

export function startPromoTimer() {
  const pad = (value) => String(value).padStart(2, '0');
  const tick = () => {
    const ms = Math.max(0, PROMO_UNTIL - Date.now());
    const values = [Math.floor(ms / 864e5), Math.floor((ms % 864e5) / 36e5), Math.floor((ms % 36e5) / 6e4), Math.floor((ms % 6e4) / 1e3)];
    for (const el of document.querySelectorAll('[data-promo-part]')) {
      const text = pad(values[Number(el.dataset.promoPart)]);
      if (el.textContent !== text) el.textContent = text;
    }
  };
  tick();
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}
