import { createGlass } from './glass.js?v=2';
import { decima } from './decima.js?v=2';
import { closet } from './closet.js?v=2';
import { powerb } from './powerb.js?v=2';
import { roadtrip } from './roadtrip.js?v=2';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let glass = null;

async function start() {
  try { await Promise.all(['640 100px "Mona Wide"', '400 17px "Mona"'].map(f => document.fonts.load(f))); } catch { /* si prosegue con il font di sistema */ }
  glass = createGlass(document.getElementById('glass'), document.getElementById('back'), reduced);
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

// Visore: schermate ingrandite e app vere in una cornice
const viewer = document.getElementById('viewer'), inner = viewer.querySelector('.viewer-in');
document.addEventListener('click', e => {
  const zoom = e.target.closest('[data-zoom]'), live = e.target.closest('[data-live]');
  if (zoom) { const i = zoom.querySelector('img'), big = new Image(i.width, i.height); big.src = i.src; big.alt = i.alt; inner.replaceChildren(big); viewer.ariaLabel = 'Schermata ingrandita'; }
  else if (live) { const f = document.createElement('iframe'); f.src = live.dataset.live; f.title = live.dataset.name; f.allow = 'camera; geolocation; clipboard-write'; inner.replaceChildren(f); viewer.ariaLabel = live.dataset.name; }
  else return;
  viewer.showModal();
});
viewer.addEventListener('click', e => { if (!e.target.closest('.viewer-in')) viewer.close(); });
viewer.addEventListener('close', () => inner.replaceChildren());

start();
