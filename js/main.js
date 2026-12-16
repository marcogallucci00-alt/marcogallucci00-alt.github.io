import { createGlass } from './glass.js';
import { decima } from './decima.js';
import { closet } from './closet.js';
import { powerb } from './powerb.js';
import { roadtrip } from './roadtrip.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let glass = null;

async function start() {
  try { await Promise.all(['640 100px "Mona Wide"', '400 17px "Mona"'].map(f => document.fonts.load(f))); } catch { /* si prosegue con il font di sistema */ }
  glass = createGlass(document.getElementById('glass'), reduced);
  if (glass) {
    root.classList.add('gl');
    glass.redraw();
    let w = innerWidth, t = 0;
    addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { if (innerWidth !== w) { w = innerWidth; glass.redraw(); } else glass.resize(); }, 120);
    });
    const loop = ms => { if (root.classList.contains('gl')) { glass.frame(ms); requestAnimationFrame(loop); } };
    requestAnimationFrame(loop);
  }
  const ctx = { flood: (...a) => glass?.flood(...a), reduced };
  for (const demo of [decima, closet, powerb, roadtrip]) {
    try { demo(ctx); } catch (e) { console.error(e); }
  }
  nav();
}

// La pillola della barra si allunga mentre corre da una voce all'altra
function nav() {
  const bar = document.querySelector('.nav'), pill = bar.querySelector('.nav-pill');
  const links = [...bar.querySelectorAll('a')], secs = links.map(a => document.querySelector(a.hash));
  const all = [...document.querySelectorAll('.sec')];
  let cur = -2, queued = false;
  const s = { l: 0, r: 0, tl: 0, tr: 0, on: false, run: false };
  const step = () => {
    const right = s.tr + s.tl > s.r + s.l; // il bordo davanti è più veloce di quello dietro
    s.l += (s.tl - s.l) * (right ? .13 : .26); s.r += (s.tr - s.r) * (right ? .26 : .13);
    if (reduced) { s.l = s.tl; s.r = s.tr; }
    pill.style.transform = `translateX(${s.l}px)`; pill.style.width = s.r - s.l + 'px';
    if (Math.abs(s.tl - s.l) + Math.abs(s.tr - s.r) > .3) requestAnimationFrame(step); else s.run = false;
  };
  const place = () => {
    const a = links[cur];
    pill.style.opacity = a ? 1 : 0;
    if (!a) { s.on = false; return; }
    s.tl = a.offsetLeft; s.tr = a.offsetLeft + a.offsetWidth;
    if (!s.on) { s.l = s.tl; s.r = s.tr; s.on = true; }
    if (!s.run) { s.run = true; requestAnimationFrame(step); }
  };
  const update = () => {
    queued = false;
    const mid = innerHeight * .45;
    const i = secs.findIndex(x => { const r = x.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    if (i !== cur) { cur = i; links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); place(); }
    const b = bar.getBoundingClientRect(), y = b.top + b.height / 2;
    const under = all.find(x => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    bar.classList.toggle('on-dark', !!under?.classList.contains('dark'));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { ask(); place(); });
  update();
}

const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  const mail = document.querySelector('.mail').href.replace('mailto:', '');
  try { await navigator.clipboard.writeText(mail); copy.textContent = 'Copiata'; }
  catch { getSelection().selectAllChildren(document.querySelector('.mail')); copy.textContent = 'Selezionata'; }
  setTimeout(() => { copy.textContent = "Copia l'email"; }, 1800);
});

start();
