// Mini configuratore: si clicca un elemento, si cambia, il CSS si scrive da solo.
// Come nel prodotto, i file di Tablet e PDA contengono solo le differenze dal generale.
const COLORS = ['#e8622a', '#c8213f', '#1b2a52', '#1769d1', '#0f8a7d', '#f3c53c', '#ffffff'];
const FILES = { web: 'custom_R10.css', tab: 'custom.3_R10.css', pda: 'custom.90_R10.css' };
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (r * 299 + g * 587 + b * 114) / 1000; };

export function powerb() {
  const $ = id => document.getElementById(id);
  const erp = $('erp'), device = $('device'), out = $('out'), sw = $('swatches'), rad = $('radius');
  const parts = [...erp.querySelectorAll('[data-sel]')];
  const rules = { web: new Map(), tab: new Map(), pda: new Map() };
  let cur = parts.find(p => p.dataset.name === 'Tasto'), scope = 'one', dev = 'web', typing = 0;
  sw.innerHTML = COLORS.map(c => `<button style="--s:${c}" data-c="${c}" aria-label="Colore ${c}" aria-pressed="false"></button>`).join('');

  const key = () => scope === 'all' ? cur.dataset.all : cur.dataset.sel;
  function computed(el) { // generale, poi dispositivo; «tutti» prima di «solo questo»
    const r = {};
    for (const m of dev === 'web' ? [rules.web] : [rules.web, rules[dev]]) for (const s of [el.dataset.all, el.dataset.sel]) Object.assign(r, m.get(s));
    return r;
  }
  function paint() {
    for (const p of parts) {
      const r = computed(p);
      for (const [v, x] of [['--c', r.color], ['--t', r.color && (lum(r.color) > 150 ? '#1b2233' : '#ffffff')], ['--r', r.radius != null && r.radius + 'px']]) x ? p.style.setProperty(v, x) : p.style.removeProperty(v);
      p.classList.toggle('sel', scope === 'all' ? p.dataset.all === cur.dataset.all : p === cur);
    }
    $('inspName').textContent = cur.dataset.name; $('inspSel').textContent = key();
    const r = computed(cur);
    rad.value = r.radius ?? 8; sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === r.color));
    $('outFile').textContent = FILES[dev];
  }
  function css() {
    const m = rules[dev];
    if (!m.size) return dev === 'web' ? '/* Scegli un colore: la regola compare qui. */' : '/* Nessuna differenza dal generale:\n   il file resta vuoto. */';
    return [...m].map(([s, r]) => `${s} {\n${r.color ? `  background: ${r.color};\n  color: ${lum(r.color) > 150 ? '#1b2233' : '#ffffff'};\n` : ''}${r.radius != null ? `  border-radius: ${r.radius}px;\n` : ''}}`).join('\n\n');
  }
  function write(type) {
    const text = css(); clearInterval(typing);
    if (!type) { out.textContent = text; return; }
    const prev = out.textContent; let i = 0;
    while (i < text.length && text[i] === prev[i]) i++;
    typing = setInterval(() => { i += 3; out.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typing); }, 16);
  }
  function set(prop, v, type) {
    const m = rules[dev], k = key();
    if (dev !== 'web' && rules.web.get(k)?.[prop] === v) { // uguale al generale: non si scrive
      const r = m.get(k); if (r) { delete r[prop]; if (!Object.keys(r).length) m.delete(k); }
    } else {
      m.set(k, { ...m.get(k), [prop]: v });
      if (scope === 'all') parts.filter(p => p.dataset.all === k && p.dataset.sel !== k).forEach(p => { const r = m.get(p.dataset.sel); if (r) { delete r[prop]; if (!Object.keys(r).length) m.delete(p.dataset.sel); } });
    }
    paint(); write(type);
  }
  erp.addEventListener('click', e => { const p = e.target.closest('[data-sel]'); if (p) { cur = p; paint(); } });
  sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set('color', b.dataset.c, true); });
  rad.addEventListener('input', () => set('radius', +rad.value, false));
  $('scope').addEventListener('change', e => { scope = e.target.value; paint(); });
  $('devices').addEventListener('change', e => { dev = e.target.value; device.dataset.device = dev; paint(); write(true); });
  paint(); write(false);
}
