// Mappa giocattolo con i conti veri dell'app: haversine, 65 km/h di media, consumi e prezzi del suo catalogo
const CARS = { benzina: [5.9, 1.75, 'Benzina'], diesel: [4.9, 1.68, 'Diesel'], gpl: [8.8, .75, 'GPL'], elettrico: [15.4, .28, 'Ricarica'] };
const STOPS = [['Milano', 45.464, 9.19], ['Cortina', 46.537, 12.136], ['Riva del Garda', 45.886, 10.841], ['Belluno', 46.14, 12.217], ['Bolzano', 46.498, 11.354], ['Verona', 45.438, 10.992]];
const DAYS = ['#ff7a5c', '#7fa2ff', '#4fd0c0', '#f0b94a', '#e58bd2', '#a5d67f'];
const BOX = { n: 46.82, s: 45.12, w: 8.72, e: 12.68 };
const NS = 'http://www.w3.org/2000/svg';
const rad = d => d * Math.PI / 180;
const km = (a, b) => { const x = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const num = (v, d = 0) => v.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });

export function roadtrip({ reduced }) {
  const $ = id => document.getElementById(id);
  const map = $('map'), svg = $('route'), pins = $('pins'), cv = $('contours'), msg = $('roadMsg');
  let W = 1, H = 1, fuel = 'benzina', anim = 0, seen = false;
  let stops = STOPS.map(([name, lat, lon]) => ({ name, lat, lon }));
  const toXY = s => [(s.lon - BOX.w) / (BOX.e - BOX.w) * W, (BOX.n - s.lat) / (BOX.n - BOX.s) * H];
  const toLL = (x, y) => ({ lon: BOX.w + x / W * (BOX.e - BOX.w), lat: BOX.n - y / H * (BOX.n - BOX.s) });
  const mk = (t, c) => { const e = document.createElementNS(NS, t); e.setAttribute('class', c); svg.append(e); return e; };
  const n = stops.length;
  const bgs = Array.from({ length: n - 1 }, () => mk('path', 'leg-bg'));
  const legs = Array.from({ length: n - 1 }, (_, i) => { const p = mk('path', 'leg'); p.style.stroke = DAYS[i % DAYS.length]; return p; });
  const car = mk('circle', 'car'); car.setAttribute('r', 6);
  stops.forEach(s => {
    const b = document.createElement('button'); b.className = 'pin'; b.innerHTML = '<b></b><span></span>'; pins.append(b); s.el = b;
    let dx = 0, dy = 0, go = false;
    const move = (x, y) => {
      x = Math.max(30, Math.min(W - 30, x)); y = Math.max(30, Math.min(H - 54, y));
      Object.assign(s, toLL(x, y)); s.name = `${num(s.lat, 2)}° ${num(s.lon, 2)}°`; s.moved = true; draw();
    };
    b.addEventListener('pointerdown', e => { const [x, y] = toXY(s); dx = x - e.clientX; dy = y - e.clientY; go = true; b.setPointerCapture(e.pointerId); msg.textContent = 'Percorso, tempi e costi seguono il dito.'; });
    b.addEventListener('pointermove', e => { if (go) move(e.clientX + dx, e.clientY + dy); });
    for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { go = false; });
    b.addEventListener('keydown', e => { const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (d) { e.preventDefault(); const [x, y] = toXY(s); move(x + d[0], y + d[1]); } });
  });

  function draw() {
    const p = stops.map(toXY);
    for (let i = 0; i < n - 1; i++) { // Catmull-Rom → Bézier
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, t = .17;
      const path = `M${b} C${b[0] + (c[0] - a[0]) * t},${b[1] + (c[1] - a[1]) * t} ${c[0] - (d[0] - b[0]) * t},${c[1] - (d[1] - b[1]) * t} ${c}`;
      bgs[i].setAttribute('d', path); legs[i].setAttribute('d', path);
    }
    stops.forEach((s, i) => {
      s.el.style.transform = `translate(${p[i][0]}px,${p[i][1]}px)`; s.el.style.setProperty('--d', i ? DAYS[(i - 1) % DAYS.length] : '#ffffff');
      s.el.firstChild.textContent = i + 1; s.el.lastChild.textContent = s.name;
      s.el.setAttribute('aria-label', `Tappa ${i + 1}, ${s.name}. Spostala con le frecce.`);
    });
    totals();
  }
  const total = () => stops.slice(1).reduce((t, s, i) => t + km(stops[i], s), 0);
  function totals() {
    const d = total(), min = Math.round(d / 65 * 60), [use, price, lab] = CARS[fuel], cost = d / 100 * use * price;
    $('tKm').textContent = '≈ ' + num(d); $('tTime').textContent = `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
    $('tCost').textContent = num(cost, 2); $('tEach').textContent = num(cost / 2, 2); $('tFuelLab').textContent = lab;
  }
  // l'auto percorre il viaggio, una tratta alla volta
  function ride(ms) {
    if (!seen) return;
    const T = 1700 * (n - 1), t = reduced ? n - 1.001 : (ms % (T + 1400)) / T * (n - 1);
    const i = Math.min(n - 2, Math.floor(t)), f = Math.min(1, t - i), e = f * f * (3 - 2 * f);
    const L = legs[i].getTotalLength(), q = legs[i].getPointAtLength(L * e);
    car.setAttribute('cx', q.x); car.setAttribute('cy', q.y);
    if (!reduced) anim = requestAnimationFrame(ride);
  }
  function intro() { // il percorso si disegna quando la mappa entra in vista
    if (reduced) return;
    legs.forEach((l, i) => { const L = l.getTotalLength(); l.animate([{ strokeDasharray: `0 ${L}`, opacity: 0 }, { strokeDasharray: `1 ${L}`, opacity: 1, offset: .02 }, { strokeDasharray: `${L} ${L}`, opacity: 1 }], { duration: 620, delay: i * 420, easing: 'ease-in-out', fill: 'backwards' }); });
    stops.forEach((s, i) => s.el.firstChild.animate([{ scale: 0 }, { scale: 1.3, offset: .6 }, { scale: 1 }], { duration: 520, delay: i * 420, easing: 'ease-out', fill: 'backwards' }));
  }
  $('optimize').addEventListener('click', () => { // vicino più prossimo, prima tappa fissa: la stessa euristica dell'app
    const before = total(), rest = stops.slice(1), from = new Map(stops.map(s => [s, toXY(s)])), next = [stops[0]];
    while (rest.length) { const c = next.at(-1); rest.sort((a, b) => km(c, a) - km(c, b)); next.push(rest.shift()); }
    stops = next; const after = total();
    if (after > before + .5) { stops = [...from.keys()]; msg.textContent = 'Questo ordine è già migliore di quello che troverei.'; return; }
    draw(); intro();
    msg.textContent = before - after < 1 ? 'Le tappe sono già nell\'ordine migliore.' : `Risparmi ${num(before - after)} km e ${num((before - after) / 65, 1)} ore di guida.`;
  });
  $('fuel').addEventListener('change', e => { fuel = e.target.value; totals(); });

  function contours() { // curve di livello decorative: marching squares su un rilievo inventato
    const k = Math.min(devicePixelRatio || 1, 2); cv.width = W * k; cv.height = H * k;
    const x = cv.getContext('2d'); x.scale(k, k);
    const z = (a, b) => { const u = a / 210, v = b / 210; return Math.sin(u * 1.7 + Math.sin(v * 1.3)) + Math.sin(v * 2.1 - u * .7 + 1.4) + .5 * Math.sin(u * 3.9 + v * 2.3) + .35 * Math.sin(v * 5.1 - u * 2.2) + (1 - b / H) * 1.6; };
    const g = 7, nx = Math.ceil(W / g), ny = Math.ceil(H / g), f = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) f.push(z(i * g, j * g));
    for (let l = -2.4, c = 0; l < 4; l += .26, c++) {
      x.beginPath();
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const o = j * (nx + 1) + i, a = f[o], b = f[o + 1], d = f[o + nx + 2], e = f[o + nx + 1], q = [];
        const cut = (m, r, x0, y0, x1, y1) => { if ((m < l) !== (r < l)) { const t = (l - m) / (r - m); q.push([(i + x0 + (x1 - x0) * t) * g, (j + y0 + (y1 - y0) * t) * g]); } };
        cut(a, b, 0, 0, 1, 0); cut(b, d, 1, 0, 1, 1); cut(d, e, 1, 1, 0, 1); cut(e, a, 0, 1, 0, 0);
        for (let m = 0; m + 1 < q.length; m += 2) { x.moveTo(...q[m]); x.lineTo(...q[m + 1]); }
      }
      x.strokeStyle = c % 4 ? 'rgba(200,222,238,.13)' : 'rgba(200,222,238,.3)'; x.lineWidth = 1; x.stroke();
    }
  }
  new ResizeObserver(() => { W = map.clientWidth; H = map.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); contours(); draw(); }).observe(map);
  let first = true;
  new IntersectionObserver(([e]) => { cancelAnimationFrame(anim); seen = e.isIntersecting; if (seen) { if (first) { first = false; intro(); } anim = requestAnimationFrame(ride); } }, { threshold: .25 }).observe(map);
}
