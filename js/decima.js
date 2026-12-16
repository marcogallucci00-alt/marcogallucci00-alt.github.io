// Tessera a timbri: in corso → decima pronta (oro) → usata → nuova
export function decima({ flood, reduced }) {
  const $ = id => document.getElementById(id);
  const card = document.querySelector('.card'), btn = $('stampBtn'), msg = $('stampMsg'), push = $('push');
  const stamps = $('stamps'), cells = $('codeCells'), life = $('codeLife');
  stamps.innerHTML = '<i></i>'.repeat(10); cells.innerHTML = '<i></i>'.repeat(169);
  const dots = [...stamps.children], cs = [...cells.children];
  let n = 6, state = 'active', born = 0, hide = 0;

  const corner = (r, c) => { // i tre riquadri di un QR
    for (const [R, C] of [[0, 0], [0, 8], [8, 0]]) {
      const a = r - R, b = c - C;
      if (a >= -1 && a <= 5 && b >= -1 && b <= 5) { if (a < 0 || b < 0 || a > 4 || b > 4) return 0; return a === 0 || b === 0 || a === 4 || b === 4 || (a === 2 && b === 2) ? 1 : 0; }
    }
    return -1;
  };
  function newCode() {
    born = performance.now();
    const d = () => String(Math.floor(1000 + Math.random() * 9000));
    $('cardCode').textContent = `${d()} ${d()}`;
    cs.forEach((el, i) => { const k = corner(Math.floor(i / 13), i % 13); el.classList.toggle('on', k < 0 ? Math.random() > .5 : !!k); });
  }
  function notify(text) {
    push.lastElementChild.textContent = text; push.classList.add('show');
    clearTimeout(hide); hide = setTimeout(() => push.classList.remove('show'), 2300);
  }
  function draw() {
    dots.forEach((d, i) => d.classList.toggle('on', i < n));
    $('cardCount').textContent = state === 'used' ? 'Usata' : `${n} di 10`;
    card.classList.toggle('used', state === 'used');
    btn.textContent = { active: 'Timbra', ready: 'Riscatta il premio', used: 'Apri una tessera nuova' }[state];
    $('cardName').textContent = { active: 'Il decimo caffè è offerto', ready: 'Decima pronta', used: 'Premio consegnato' }[state];
  }
  const wave = (name, el) => {
    const a = card.getBoundingClientRect(), b = el.getBoundingClientRect();
    flood(card, name, b.left + b.width / 2 - a.left, b.top + b.height / 2 - a.top);
  };
  btn.addEventListener('click', () => {
    if (state === 'active') {
      n++; newCode();
      if (n === 10) {
        state = 'ready'; wave('gold', dots[9]); notify('Decima pronta: il prossimo caffè è offerto.');
        msg.textContent = 'Il cliente riceve l\'avviso, la tessera diventa d\'oro. Ora tocca al cassiere.';
      } else {
        const left = 10 - n; notify(`Timbro registrato, ${n} di 10.`);
        msg.textContent = left === 1 ? 'Ne manca uno solo. E il codice è già cambiato.' : `Mancano ${left} timbri. E il codice è già cambiato.`;
      }
    } else if (state === 'ready') {
      state = 'used'; wave('used', cells); notify('Premio consegnato. Buon caffè.');
      msg.textContent = 'Tessera usata: il premio si riscatta una volta sola.';
    } else {
      state = 'active'; n = 0; newCode(); wave('ember', dots[0]); msg.textContent = 'Tessera nuova, zero timbri. Si ricomincia.';
    }
    draw();
  });
  card.addEventListener('pointermove', e => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  });
  // il codice vive 30 secondi, come nel prodotto
  setInterval(() => {
    const left = 1 - (performance.now() - born) / 30000;
    if (left <= 0 && state !== 'used') newCode();
    life.style.transform = `scaleX(${Math.max(0, left)})`;
  }, 250);
  newCode(); draw();
}
