/*
 * «Дизайн і сайти» · block 4 «Як працюємо», «Корінці» (the owner's pick, 30 Nov 2026; markup SitesHow.tsx, rules
 * sites.css). Five stages as spines in a row: a click opens one, the others stay spines. A stage that opens plays its
 * picture in (the board's little scene of round 11, «Креслення»: the plan's boxes tick, the client's stamp lands, the
 * design wipes in over the scheme, a cursor clicks and leaves an edit, the test request arrives) and fills its ticks.
 * A phone (up to 860 px): the stages are cards in a row the thumb swipes; the card in sight is the open one, and the
 * numbered pills over the row show it and go to a card. The time row, the call to action and the entrance scene «how»
 * live in sites-runtime.js. Motion: WAAPI on transform / opacity, on opening only; nothing at rest; without motion a
 * stage just opens.
 */
const SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const POP = 'cubic-bezier(0.34, 1.4, 0.64, 1)';

export function mountHow({ motion }) {
  const root = document.querySelector('[data-how]');
  const row = root?.querySelector('.st-sp__row');
  if (!root || !row) return null;
  const items = [...row.querySelectorAll('.st-sp__it')];
  const dots = [...root.querySelectorAll('.st-sp__dot')];
  const phone = matchMedia('(max-width: 860px)');

  // the stages' pictures load once the block is near (one design picture for stages 3–5, fetched once)
  const imgs = [...root.querySelectorAll('.st-bd img')];
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    near.disconnect();
    imgs.forEach((img) => { img.loading = 'eager'; });
  }, { rootMargin: '900px 0px' });
  near.observe(root);

  /* ---------- a stage's picture plays in, from a blank sheet ---------- */
  let fx = [];
  const play = (it) => {
    fx.forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
    fx = [];
    if (!motion) return;
    const add = (el, frames, options) => { if (el) fx.push(el.animate(frames, { easing: SETTLE, fill: 'backwards', ...options })); };
    const vp = it.querySelector('.st-bd__vp');
    if (!vp) return;
    const q = (s) => vp.querySelector(s);
    const n = Number(it.dataset.st);
    for (const layer of vp.querySelectorAll('[data-l]')) {
      const key = layer.dataset.l;
      if (key === 'paper') add(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      else if (key === 'd') {
        // the design wipes in from the left: the frame moves in, the picture holds still inside it
        add(q('.st-bd__wipe'), [{ transform: 'translate3d(-100%, 0, 0)' }, { transform: 'none' }], { duration: 900 });
        add(q('.st-bd__wipe-in'), [{ transform: 'translate3d(100%, 0, 0)' }, { transform: 'none' }], { duration: 900 });
      } else if (key === 'p') add(layer, [{ opacity: 0, transform: 'translate3d(0, 30%, 0)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 300 });
      else add(layer, [{ opacity: 0, transform: 'translate3d(0, 12px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120 });
    }
    if (n === 1) {
      vp.querySelectorAll('.st-bd__bub').forEach((bub, i) => add(bub, [{ opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 260 + i * 110 }));
      vp.querySelectorAll('.st-bd__box b').forEach((box, i) => add(box, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 420, delay: 560 + i * 150, easing: POP }));
    } else if (n === 2) {
      add(q('.st-bd__stamp'), [{ opacity: 0, transform: 'rotate(-10deg) scale(1.25)' }, { opacity: 1, transform: 'rotate(-6deg) scale(1)' }], { duration: 420, delay: 480, easing: POP });
      vp.querySelectorAll('.st-bd__lead').forEach((lead, i) => add(lead, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 220 + i * 90 }));
    } else if (n === 3) {
      add(q('.st-bd__tag--d'), [{ opacity: 0, transform: 'translate3d(0, 6px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 700 });
    } else if (n === 4) {
      const cur = q('.st-bd__cur');
      add(cur, [{ opacity: 0, transform: 'translate3d(-520%, 360%, 0)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 500 });
      if (cur) fx.push(cur.animate([{ transform: 'none' }, { transform: 'scale(0.8)' }, { transform: 'none' }], { duration: 160, delay: 1220 }));
      add(q('.st-bd__pin'), [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 1340, easing: POP });
      add(q('.st-bd__note'), [{ opacity: 0, transform: 'translate3d(0, 8px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 1460 });
    } else if (n === 5) {
      add(q('.st-bd__toast'), [{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 560 });
      add(q('.st-bd__ok'), [{ transform: 'scale(0.4)' }, { transform: 'none' }], { duration: 420, delay: 860, easing: POP });
      add(q('.st-bd__acc'), [{ opacity: 0, transform: 'translate3d(0, 6px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 780 });
    }
    // what the stage gives: its ticks fill one by one
    it.querySelectorAll('.st-hw__tick').forEach((tick, i) => add(tick, [{ transform: 'scale(0.4)' }, { transform: 'none' }], { duration: 420, delay: 200 + i * 70, easing: POP }));
  };

  /* ---------- one stage open ---------- */
  let cur = Math.max(0, items.findIndex((it) => it.classList.contains('is-open')));
  const mark = () => dots.forEach((d, j) => (j === cur ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current')));
  const open = (i) => {
    if (i === cur || !items[i]) return;
    cur = i;
    items.forEach((it, j) => {
      const on = j === i;
      it.classList.toggle('is-open', on);
      it.querySelector('.st-sp__spine')?.setAttribute('aria-expanded', String(on));
    });
    mark();
    play(items[i]);
  };
  items.forEach((it, i) => it.querySelector('.st-sp__spine')?.addEventListener('click', () => open(i)));

  /* ---------- a phone: the card at the row's start is the open one (at the row's end, the last); a pill opens its
     card at once and goes there ---------- */
  const pad = () => parseFloat(getComputedStyle(row).paddingLeft) || 0;
  const pick = () => {
    if (row.scrollLeft >= row.scrollWidth - row.clientWidth - 2) return items.length - 1;
    const start = row.getBoundingClientRect().left + pad();
    let best = 0;
    let gap = Infinity;
    items.forEach((it, i) => {
      const d = Math.abs(it.getBoundingClientRect().left - start);
      if (d < gap) { gap = d; best = i; }
    });
    return best;
  };
  let pending = -1;
  let settle = 0;
  row.addEventListener('scroll', () => {
    if (!phone.matches) return;
    clearTimeout(settle);
    settle = setTimeout(() => {
      // (a pill's own scroll ends on its card, even the last ones a wide row cannot bring to its start)
      if (pending >= 0) { open(pending); pending = -1; return; }
      open(pick());
    }, 90);
  }, { passive: true });
  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    pending = i;
    open(i);
    const card = items[i];
    row.scrollTo({ left: row.scrollLeft + card.getBoundingClientRect().left - row.getBoundingClientRect().left - pad(), behavior: motion ? 'smooth' : 'auto' });
  }));
  mark();
  return { open };
}
