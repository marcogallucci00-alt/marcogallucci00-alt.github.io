// Capi sparsi attorno al telefono: si toccano, si ritagliano, entrano nel look
const P = { // sagome su 200×200: contorno, pieghe
  tee: ['M70 34 C80 47 120 47 130 34 L152 42 L184 78 L160 100 L148 89 L150 170 Q100 178 50 170 L52 89 L40 100 L16 78 L48 42 Z', 'M70 34 C78 56 122 56 130 34 M52 89 L56 66 M148 89 L144 66 M80 165 Q84 130 76 108'],
  shirt: ['M76 28 L100 42 L124 28 L150 38 L172 64 L182 138 L160 143 L149 88 L152 176 Q100 182 48 176 L51 88 L40 143 L18 138 L28 64 L50 38 Z', 'M76 28 L86 58 L100 42 L114 58 L124 28 M100 42 V178 M100 70h.1 M100 94h.1 M100 118h.1 M100 142h.1 M116 78 h22 v22 l-11 6 l-11 -6 Z'],
  knit: ['M72 34 Q100 22 128 34 L154 46 L174 76 L184 150 L160 156 L150 102 L152 168 Q152 176 144 176 H56 Q48 176 48 168 L50 102 L40 156 L16 150 L26 76 L46 46 Z', 'M72 34 Q100 58 128 34 M76 38 Q100 68 124 38 M49 160 H151 M19 140 L42 146 M181 140 L158 146 M74 80 V150 M100 78 V150 M126 80 V150'],
  jeans: ['M58 18 H142 L152 92 L148 186 H110 L102 84 H98 L90 186 H52 L48 92 Z', 'M57 32 H143 M100 32 V84 M62 34 Q66 52 80 50 M138 34 Q134 52 120 50 M56 176 H90 M110 176 H147 M72 70 L70 160 M128 70 L130 160'],
  skirt: ['M66 34 H134 L168 160 Q100 184 32 160 Z', 'M64 46 H136 M84 46 L68 168 M100 46 V174 M116 46 L132 168 M74 46 L48 164 M126 46 L152 164'],
  trousers: ['M62 18 H138 L150 70 L160 184 H116 L102 78 H98 L84 184 H40 L50 70 Z', 'M61 30 H139 M100 30 V78 M78 34 L64 182 M122 34 L136 182 M66 34 L60 54 M134 34 L140 54'],
  sneakers: ['M22 112 Q26 88 44 92 Q62 110 84 102 L108 84 Q122 104 160 112 Q186 118 184 142 Q184 152 172 152 H34 Q20 152 20 138 Z', 'M20 138 H184 M92 98 L104 110 M102 91 L115 105 M112 88 L126 102 M44 92 Q46 116 34 136 M140 108 Q134 124 142 138'],
  boots: ['M56 26 H116 L114 96 Q122 118 160 124 Q180 130 178 156 H120 L112 148 L106 168 H58 Q50 100 56 26 Z', 'M56 40 H116 M58 150 H112 M76 60 Q86 90 78 120 M114 96 Q100 104 96 120'],
  bag: ['M36 84 H164 L176 168 Q100 182 24 168 Z', 'M66 84 Q66 30 100 30 Q134 30 134 84 M32 112 Q100 134 168 112 M92 118 H108 V134 H92 Z'],
};
const ITEMS = [
  { id: 'tee', n: 'T-shirt bianca', k: 'top', c: ['#ffffff', '#e2dbe2'], line: '#b7a9b5' },
  { id: 'shirt', n: 'Camicia azzurra', k: 'top', c: ['#cfe0f7', '#8fb0de'], line: '#5f82b4' },
  { id: 'knit', n: 'Maglione rosa', k: 'top', c: ['#f2889f', '#c4456f'], line: '#942d54' },
  { id: 'jeans', n: 'Jeans', k: 'low', c: ['#5b7fb0', '#2d4770'], line: '#9db8da' },
  { id: 'skirt', n: 'Gonna prugna', k: 'low', c: ['#7b4a78', '#43243f'], line: '#a97ba5' },
  { id: 'trousers', n: 'Pantaloni sabbia', k: 'low', c: ['#e6d3b4', '#bd9f74'], line: '#957a52' },
  { id: 'sneakers', n: 'Sneakers', k: 'feet', c: ['#ffffff', '#d9d3de'], line: '#a79ab0' },
  { id: 'boots', n: 'Stivaletti', k: 'feet', c: ['#6a3b2c', '#33180f'], line: '#a06b57' },
  { id: 'bag', n: 'Borsa', k: 'bag', c: ['#e0a13e', '#a8661a'], line: '#7c480d' },
];
// posizioni sparse: frazione di larghezza e altezza, rotazione, scala
const HOMES = {
  wide: [[.06, .64, -14, 1.2], [.88, .18, 9, 1.15], [.22, .8, -6, 1.25], [.4, .64, 8, 1.2], [.95, .5, 15, 1.1]],
  thin: [[.16, .075, -12, 1], [.5, .06, 5, 1], [.84, .075, 12, .95], [.22, .875, 8, .95], [.74, .875, -9, .95]],
};
const SLOTS = { top: [.47, .26, -2, 1.28], low: [.47, .62, 2, 1.22], feet: [.3, .91, -4, .72], bag: [.84, .6, 7, .68] };
const DAYS = [['26° sole', ['tee', 'skirt', 'sneakers']], ['9° pioggia', ['knit', 'jeans', 'boots']], ['17° nuvole', ['shirt', 'trousers', 'sneakers']], ['12° vento', ['knit', 'skirt', 'boots']], ['21° sole', ['tee', 'jeans', 'sneakers']]];

export function closet() {
  const stage = document.getElementById('closetStage'), wrap = document.getElementById('garments'), board = document.getElementById('board');
  const msg = document.getElementById('closetMsg');
  const worn = { top: 'shirt', low: 'trousers', feet: 'sneakers', bag: 'bag' };
  let day = -1;
  wrap.innerHTML = ITEMS.map(i => {
    const [a, b] = P[i.id];
    return `<button class="garment" data-id="${i.id}" aria-label="${i.n}"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="g-${i.id}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="${i.c[0]}"/><stop offset="1" stop-color="${i.c[1]}"/></linearGradient></defs>
      <path d="${a}" fill="url(#g-${i.id})"/><path d="${b}" fill="none" stroke="${i.line}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path class="cut" d="${a}" pathLength="1"/></svg></button>`;
  }).join('');
  const els = Object.fromEntries([...wrap.children].map(e => [e.dataset.id, e]));
  let free = ITEMS.filter(i => worn[i.k] !== i.id).map(i => i.id); // ordine = posto occupato

  function layout() {
    const s = stage.getBoundingClientRect(), b = board.getBoundingClientRect();
    const homes = innerWidth <= 1080 ? HOMES.thin : HOMES.wide, size = els.tee.offsetWidth;
    const put = (id, x, y, r, k) => { els[id].style.transform = `translate(${x - size / 2}px,${y - size / 2}px) rotate(${r}deg) scale(${k})`; };
    free.forEach((id, i) => { const [x, y, r, k] = homes[i]; put(id, x * s.width, y * s.height, r, k); els[id].classList.remove('worn'); els[id].style.zIndex = 1; });
    const unit = Math.min(1, b.height / 420) * (150 / size);
    for (const [k, id] of Object.entries(worn)) {
      const [x, y, r, sc] = SLOTS[k];
      put(id, b.left - s.left + x * b.width, b.top - s.top + y * b.height, r, sc * unit);
      els[id].classList.add('worn'); els[id].style.zIndex = { low: 2, top: 3, feet: 4, bag: 5 }[k];
    }
  }
  function wear(id) {
    const it = ITEMS.find(i => i.id === id), old = worn[it.k];
    if (old === id) return;
    free[free.indexOf(id)] = old; worn[it.k] = id;
  }
  wrap.addEventListener('click', e => {
    const el = e.target.closest('.garment'); if (!el) return;
    const it = ITEMS.find(i => i.id === el.dataset.id);
    if (worn[it.k] === it.id) { msg.textContent = `${it.n}: è già nel look di oggi.`; return; }
    if (el.classList.contains('cutting')) return;
    el.classList.add('cutting'); msg.textContent = `${it.n}: ritaglio in corso, qui sul dispositivo.`;
    setTimeout(() => { el.classList.remove('cutting'); wear(it.id); layout(); msg.textContent = `${it.n} nel look. Il capo di prima torna nell'armadio.`; }, 640);
  });
  document.getElementById('surprise').addEventListener('click', () => {
    day = (day + 1) % DAYS.length;
    const d = new Date(); d.setDate(d.getDate() + day + 1);
    document.getElementById('closetDay').textContent = d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('weather').textContent = DAYS[day][0];
    DAYS[day][1].forEach(wear); layout();
    msg.textContent = `Look pronto per ${DAYS[day][0].replace('° ', ' gradi e ')}.`;
  });
  layout();
  new ResizeObserver(layout).observe(stage);
}
