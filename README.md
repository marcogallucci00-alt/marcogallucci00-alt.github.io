# Portfolio di Marco Gallucci

Sito statico con quattro progetti da provare nella pagina: Decima, My Daily Closet, PowerB Custom Studio, RoadTrip Planner.

HTML, CSS e JavaScript senza framework e senza build. Nessun tracciamento, nessuna richiesta a servizi esterni.

## Struttura

| File | Cosa fa |
|---|---|
| `index.html` | testi e struttura |
| `css/style.css` | stile e adattamento agli schermi |
| `js/glass.js` | il vetro liquido in WebGL2: sfondo, titoli, pannelli, gocce |
| `js/main.js` | avvio e barra di navigazione |
| `js/decima.js`, `closet.js`, `powerb.js`, `roadtrip.js` | una demo per progetto |

I pannelli con `data-panel` diventano vetro da soli: `data-radius` è il raggio, `data-tint` il colore (elenco in `glass.js`). `data-pal` sceglie i colori di sfondo della sezione.

Senza WebGL2 il sito usa sfocature CSS. Con «riduci movimento» attivo lo sfondo resta fermo.

## Provarlo in locale

```bash
python3 -m http.server 4173
```

Poi apri http://localhost:4173.

## Pubblicarlo

Su GitHub: Settings → Pages → Deploy from a branch → `main`, cartella `/ (root)`.

Font: Mona Sans, licenza SIL OFL (`fonts/LICENSE-mona-sans.txt`).
