// Il vetro liquido della pagina, a strati: sfondo (canvas), titoli (testo vero, sempre nitido), vetro (canvas trasparente).
// I pannelli HTML dicono solo dove sono: la forma di vetro li segue.

export const PALETTES = { // base, tre macchie di colore, inchiostro
  pearl: ['#e4e7eb', '#f7f9fb', '#c3ccd8', '#d9d3e2', '#101318'],
  ember: ['#1c0f0a', '#8a3010', '#3a170c', '#6b230b', '#fbeee2'],
  blush: ['#f7ebec', '#f5bfd0', '#cdbdf3', '#fff6ee', '#2a1c2b'],
  steel: ['#e9ecf4', '#ff9a5e', '#bccbf0', '#ffffff', '#141a2b'],
  night: ['#0b0f15', '#1d3242', '#7d2213', '#14202c', '#f1f4f6'],
};
export const TINTS = { // rgb, forza
  ember: ['#b8420f', .62], gold: ['#b07c20', .8], used: ['#4b4e56', .78],
  blush: ['#ffffff', .42], steel: ['#ffffff', .5], night: ['#16222d', .55], pearl: ['#ffffff', .4],
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const palette = n => new Float32Array(PALETTES[n].flatMap(rgb));
const tint = n => [...rgb(TINTS[n][0]), TINTS[n][1]];

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform float uS, uT, uEdge;
uniform vec3 uA[5], uB[5];
uniform sampler2D uT0, uT1; uniform vec4 uR0, uR1; uniform vec2 uAmp;
uniform vec4 uBox[3]; uniform float uRad[3];
uniform vec4 uTint[3], uTintB[3]; uniform vec3 uWave[3];
uniform vec4 uDrop[3]; uniform vec2 uVel[3];
uniform vec2 uLight; uniform float uBack;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float smin(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }

float titleA(sampler2D t, vec4 r, float amp, vec2 p, float lod){
  vec2 uv = (p-r.xy)/r.zw;
  vec2 i = step(vec2(0.),uv)*step(uv,vec2(1.));
  return textureLod(t, uv, lod).a*i.x*i.y*(1.-amp);
}
vec3 scene(vec2 p, float lod){
  float w = uRes.y*.1;
  float m = smoothstep(uEdge-w, uEdge+w, p.y + sin(p.x*.0042+uT*.35)*26. + sin(p.x*.011-uT*.2)*10.);
  vec3 b = mix(uA[0],uB[0],m), c1 = mix(uA[1],uB[1],m), c2 = mix(uA[2],uB[2],m), c3 = mix(uA[3],uB[3],m), ink = mix(uA[4],uB[4],m);
  vec2 q = p/uRes.y; float asp = uRes.x/uRes.y;
  q += .06*vec2(sin(q.y*3.+uT*.21), cos(q.x*2.6-uT*.17));
  float a1 = exp(-2.6*dot(q-vec2(asp*.86,.2), q-vec2(asp*.86,.2)));
  vec2 v2 = q-vec2(asp*.1+.08*sin(uT*.13),.72); float a2 = exp(-2.2*dot(v2,v2));
  vec2 v3 = q-vec2(asp*.55,.45+.1*cos(uT*.11)); float a3 = exp(-5.*dot(v3,v3));
  vec3 c = mix(b, c1, a1*.8); c = mix(c, c2, a2*.75); c = mix(c, c3, a3*.45);
  float t = max(titleA(uT0,uR0,uAmp.x,p,lod), titleA(uT1,uR1,uAmp.y,p,lod));
  return mix(c, ink, t);
}
float box(vec2 p, vec4 b, float r){ vec2 q = abs(p-b.xy)-b.zw+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float drop(vec2 p, vec4 d, vec2 v){
  if(d.z < 1.) return 1e4;
  p -= d.xy; float s = length(v);
  if(s > .001){ vec2 n = v/s; float k = min(s,.55); float al = dot(p,n); p += n*al*(1./(1.+k)-1.); vec2 t = vec2(-n.y,n.x); p += t*dot(p,t)*k*.45; }
  p += sin(p.yx*(2.2/d.z)+uT*.9)*d.z*.035;
  return length(p)-d.z;
}
vec2 parts(vec2 p){
  float a = 1e4, b = 1e4;
  for(int i=0;i<3;i++){ a = min(a, box(p,uBox[i],uRad[i])); b = smin(b, drop(p,uDrop[i],uVel[i]), 90.); }
  return vec2(a,b);
}
float sdf(vec2 p){ vec2 s = parts(p); return smin(s.x,s.y,56.); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y*uS-gl_FragCoord.y)/uS;
  if(uBack > .5){ o = vec4(scene(p,0.)+(hash(p+fract(uT))-.5)/160.,1.); return; }
  vec2 s = parts(p); float d = smin(s.x,s.y,56.);
  if(d > 260.){ o = vec4(0.); return; }
  vec3 col = vec3(0.);
  float aa = .8/uS;
  if(d < aa){
    float e = 1.2;
    vec2 g = vec2(sdf(p+vec2(e,0.))-sdf(p-vec2(e,0.)), sdf(p+vec2(0.,e))-sdf(p-vec2(0.,e)));
    g /= max(length(g),1e-4);
    float pan = 1.-smoothstep(-18.,18., s.x-s.y);            // 1 = pannello, 0 = goccia
    float R = 0.; vec2 C = vec2(0.); float cw = 1e-4;
    for(int i=0;i<3;i++){ float q = distance(p,uDrop[i].xy)/max(uDrop[i].z,1.); float wg = uDrop[i].z > 1. ? exp(-3.*q*q) : 0.; R += uDrop[i].z*wg; C += uDrop[i].xy*wg; cw += wg; }
    R /= cw; C = cw > .001 ? C/cw : p;
    float bw = mix(max(R,24.), 30., pan);
    float t = clamp(-d/bw,0.,1.), k = 1.-t;
    vec2 off = -g*pow(k,1.7)*bw*mix(1.25,1.9,pan);
    float lod = pan*smoothstep(.1,1.,t)*4.2;
    if(pan > .5){
      for(int i=0;i<4;i++){ float an = float(i)*1.5708+hash(p)*1.2; vec2 j = vec2(cos(an),sin(an))*7.*t; col += scene(p+off+j,lod)*.25; }
      float ca = k*k*k*9.; col.r = mix(col.r, scene(p+off+g*ca,lod).r, k); col.b = mix(col.b, scene(p+off-g*ca,lod).b, k);
    } else {
      // lente: ingrandisce al centro, piega forte solo vicino al bordo
      vec2 z = p+(C-p)*.2*smoothstep(0.,.5,t); vec2 o2 = -g*pow(k,6.)*bw*.62; float lo = .6*k;
      col = vec3(scene(z+o2*.965,lo).r, scene(z+o2,lo).g, scene(z+o2*1.035,lo).b);
      col = mix(col, vec3(1.), .05);
    }
    for(int i=0;i<3;i++){
      float ins = (1.-smoothstep(-1.,1.,box(p,uBox[i],uRad[i])))*pan;
      vec2 w = p-uWave[i].xy; float an = atan(w.y,w.x);
      float f = 1.-smoothstep(-26.,26., length(w)-uWave[i].z+sin(an*5.+uT*2.)*14.+sin(an*9.-uT)*8.);
      vec4 tt = mix(uTint[i],uTintB[i],f);
      float ring = f*(1.-f)*4.*step(1.,uWave[i].z);
      float sheen = clamp(dot((p-uBox[i].xy)/max(uBox[i].zw,vec2(1.)), normalize(uLight-uBox[i].xy+vec2(.01)))*.5+.5,0.,1.);
      vec3 tc = tt.rgb*(.78+.42*sheen);
      col = mix(col, tc, tt.a*ins*mix(1.,.55,k)); col += ring*ins*.22;
    }
    vec2 L = normalize(uLight-p+vec2(.01)); float nl = dot(g,L);
    float rim = 1.-smoothstep(0.,2.4,-d);
    col += rim*(.16+.75*pow(max(nl,0.),3.)+.4*pow(max(-nl,0.),4.));
    col += pow(k,4.)*(.26*max(nl,0.)+.08);
    col -= pow(k,2.2)*.1*(1.-rim);
    if(pan < .5){ // riflesso della goccia
      float sp = pow(max(nl,0.),10.)*smoothstep(.1,.26,t)*(1.-smoothstep(.3,.5,t));
      col += sp*.4;
    }
  }
  if(d > -aa){
    // fuori dal vetro: solo ombra e luce, sopra i titoli
    float sh = sdf(p-vec2(0.,16.));
    float dark = .2*exp(-max(sh,0.)/26.);
    vec2 L = normalize(p-uLight+vec2(.01));
    float lit = .1*exp(-max(sdf(p-L*22.),0.)/9.)*smoothstep(0.,30.,d);
    o = mix(vec4(col,1.), vec4(vec3(lit),dark), smoothstep(-aa,aa,d));
  } else o = vec4(col,1.);
  o.rgb += (hash(p+fract(uT))-.5)/160.*o.a;
}`;

function context(canvas, alpha) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  try {
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  } catch (e) { console.warn('Vetro WebGL non disponibile:', e.message); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.bindAttribLocation(pr, 0, 'a'); const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = new Proxy({}, { get: (c, n) => c[n] ?? (c[n] = gl.getUniformLocation(pr, n)) });
  return { gl, u };
}

export function createGlass(canvas, back, reduced) {
  const top = context(canvas, true), low = top && context(back, false);
  if (!low) return null;
  const { gl, u } = top, { gl: bg, u: ub } = low;
  bg.uniform1f(ub.uBack, 1); bg.uniform1i(ub.uT0, 0); bg.uniform1i(ub.uT1, 1); bg.uniform2f(ub.uAmp, 1, 1);
  gl.uniform1i(u.uT0, 0); gl.uniform1i(u.uT1, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const SB = .5, OVER = 140; // margine oltre lo schermo: durante lo scorrimento il vetro resta incollato al contenuto
  const titles = [...document.querySelectorAll('[data-title]')].map(el => ({ el, tex: gl.createTexture(), shift: 0 }));
  const secs = [...document.querySelectorAll('[data-pal]')].map(el => ({ el, pal: palette(el.dataset.pal) }));
  const panels = [...document.querySelectorAll('[data-panel]')].map(el => ({
    el, rad: +el.dataset.radius, a: tint(el.dataset.tint), b: tint(el.dataset.tint), wave: [0, 0, 0], goal: 0,
  }));
  const rests = [...document.querySelectorAll('[data-rest]')];
  let W = 0, H = 0, S = 1, quality = 1, lost = false;
  const drops = [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0 }));
  const mouse = { x: 0, y: 0, on: false };
  const light = { x: 0, y: 0 };

  function drawTitle(t) {
    const r = t.el.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), pad = 24;
    const c = document.createElement('canvas');
    const k = Math.min(dpr, 4000 / (r.width + pad * 2));
    c.width = Math.ceil((r.width + pad * 2) * k); c.height = Math.ceil((r.height + pad * 2) * k);
    const x = c.getContext('2d'); x.scale(k, k);
    const cs = getComputedStyle(t.el);
    x.font = `${cs.fontWeight} ${cs.fontSize} "Mona Wide"`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    for (const l of t.el.querySelectorAll('.line')) {
      const b = l.getBoundingClientRect(), m = x.measureText(l.textContent);
      const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      x.fillText(l.textContent, b.left - r.left + pad, b.top - r.top + pad + (b.height - asc - desc) / 2 + asc);
    }
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    t.pad = pad; t.w = r.width;
  }
  function resize() {
    W = document.documentElement.clientWidth; H = innerHeight + OVER * 2;
    const area = W * H, dpr = Math.min(devicePixelRatio || 1, 2);
    S = Math.max(.8, Math.min(dpr, Math.sqrt(5.2e6 / area)) * quality);
    canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
    back.width = Math.round(W * SB); back.height = Math.round(H * SB); // lo sfondo è sfumato: gli basta metà risoluzione
    for (const c of [canvas, back]) { c.style.width = W + 'px'; c.style.height = H + 'px'; }
    gl.viewport(0, 0, canvas.width, canvas.height); bg.viewport(0, 0, back.width, back.height);
  }
  const redraw = () => { resize(); titles.forEach(drawTitle); };

  function target(sy) { // dove riposa la goccia: attaccata ai pannelli, o accanto al testo
    const mid = innerHeight * .55; let best = null, bd = 1e9;
    for (const el of [...panels.map(p => p.el), ...rests]) {
      const r = el.getBoundingClientRect(), y = r.top + r.height / 2, d = Math.max(0, Math.abs(y - mid) - r.height * .35);
      if (d < bd) { bd = d; best = { el, r, y }; }
    }
    return best;
  }
  let last = 0, slow = 0, frames = 0;
  function frame(ms) {
    if (lost) return;
    const dt = Math.min((ms - last) / 1000 || .016, .05); last = ms;
    const sy = scrollY, time = reduced ? 8 : ms / 1000;
    canvas.style.transform = back.style.transform = `translate3d(0,${sy - OVER}px,0)`;

    // qualità adattiva
    if (!reduced && document.visibilityState === 'visible') { if (dt > .024) slow++; if (++frames > 70 || slow > 24) { if (slow > frames * .55 && quality > .45) { quality *= .8; resize(); } slow = frames = 0; } }

    // palette: due sezioni al massimo, con confine liquido
    let i = secs.findIndex(s => s.el.getBoundingClientRect().bottom > innerHeight * .02); if (i < 0) i = secs.length - 1;
    const n = Math.min(i + 1, secs.length - 1), edge = secs[i].el.getBoundingClientRect().bottom;
    for (const [g, v] of [[gl, u], [bg, ub]]) { g.uniform3fv(v.uA, secs[i].pal); g.uniform3fv(v.uB, secs[n].pal); g.uniform1f(v.uEdge, (n === i ? 1e5 : edge + innerHeight * .05) + OVER); }

    // titoli: i due più vicini allo schermo
    const near = titles.map(t => ({ t, r: t.el.getBoundingClientRect() })).sort((a, b) => Math.abs(a.r.top + a.r.height / 2 - innerHeight / 2) - Math.abs(b.r.top + b.r.height / 2 - innerHeight / 2)).slice(0, 2);
    // entrando il titolo sale e prende corpo; la copia dentro il vetro segue lo stesso movimento
    const amp = near.map(({ t, r }) => {
      const a = reduced ? 0 : Math.min(1, Math.max(0, (r.top - t.shift + r.height * .3 - innerHeight * .74) / (innerHeight * .26)));
      const sh = a * a * r.height * .5;
      if (sh !== t.shift || a !== t.a) { t.el.style.transform = sh ? `translateY(${sh}px)` : ''; t.el.style.opacity = 1 - a; }
      t.shift = sh; t.a = a; return a;
    });
    near.forEach(({ t }, k) => {
      const r = t.el.getBoundingClientRect();
      gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.uniform4f(k ? u.uR1 : u.uR0, r.left - t.pad, r.top - t.pad + OVER, r.width + t.pad * 2, r.height + t.pad * 2);
    });
    gl.uniform2f(u.uAmp, amp[0], amp[1]);

    // pannelli
    const vis = panels.map(p => ({ p, r: p.el.getBoundingClientRect() })).sort((a, b) => Math.abs(a.r.top + a.r.height / 2 - innerHeight / 2) - Math.abs(b.r.top + b.r.height / 2 - innerHeight / 2)).slice(0, 3);
    const box = [], rad = [], ta = [], tb = [], wv = [];
    for (const { p, r } of vis) {
      box.push(r.left + r.width / 2, r.top + r.height / 2 + OVER, r.width / 2, r.height / 2);
      rad.push(Math.min(p.rad, r.width / 2, r.height / 2)); ta.push(...p.a); tb.push(...p.b);
      if (p.goal) { p.wave[2] = reduced ? p.goal : p.wave[2] + dt * 760; if (p.wave[2] >= p.goal) { p.a = p.b; p.wave[2] = p.goal = 0; } }
      wv.push(r.left + p.wave[0], r.top + p.wave[1] + OVER, p.wave[2]);
    }
    gl.uniform4fv(u.uBox, box); gl.uniform1fv(u.uRad, rad); gl.uniform4fv(u.uTint, ta); gl.uniform4fv(u.uTintB, tb); gl.uniform3fv(u.uWave, wv);

    // gocce: la viaggiatrice, la satellite, quella del puntatore
    const base = Math.min(innerWidth, innerHeight * 1.2), inHero = sy < innerHeight * .6;
    const tg = []; 
    if (inHero) {
      const h = titles[0].el.getBoundingClientRect(), f = Math.sin(time * .42), g = Math.cos(time * .31);
      if (innerWidth <= 720) tg.push({ x: W * (.64 + .07 * f), y: h.bottom + W * (.2 + .05 * g), r: W * .23 });
      else tg.push({ x: h.left + h.width * (.9 + .035 * f), y: h.top + h.height * (.27 + .05 * g), r: Math.min(base * .175, h.height * .34) });
      tg.push({ x: h.left + h.width * (.36 - .12 * g), y: h.top + h.height * (.56 + .1 * f), r: base * .06 });
    } else {
      const b = target(sy), isRest = b.el.hasAttribute('data-rest');
      const x = b.r.left + b.r.width / 2, y = b.y;
      tg.push({ x, y, r: isRest ? Math.min(b.r.width, b.r.height) / 2 : 34 });
      tg.push({ x: x + (isRest ? Math.cos(time * .7) * b.r.width * .62 : 0), y: y + (isRest ? Math.sin(time * .7) * b.r.height * .5 : 0), r: isRest ? b.r.width * .13 : 18 });
    }
    tg.push(mouse.on && !reduced ? { x: mouse.x, y: mouse.y, r: inHero ? base * .06 : 22 } : { x: drops[2].x, y: drops[2].y - sy, r: 0 });
    const dv = [], vv = [];
    drops.forEach((d, k) => { // molla in coordinate del documento
      const T = tg[k], st = k === 2 ? 120 : 34, da = k === 2 ? 17 : 8.5, ty = T.y + sy;
      if (reduced || !d.init) { d.x = T.x; d.y = ty; d.r = T.r; d.init = true; }
      else { d.vx += ((T.x - d.x) * st - d.vx * da) * dt; d.vy += ((ty - d.y) * st - d.vy * da) * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += (T.r - d.r) * Math.min(1, dt * 5); }
      dv.push(d.x, d.y - sy + OVER, d.r, 0); vv.push(d.vx / 2600, d.vy / 2600);
    });
    gl.uniform4fv(u.uDrop, dv); gl.uniform2fv(u.uVel, vv);

    const lx = mouse.on ? mouse.x : W * (.5 + .4 * Math.sin(time * .2)), ly = mouse.on ? mouse.y : innerHeight * .08;
    light.x += (lx - light.x) * .08; light.y += (ly - light.y) * .08;
    gl.uniform2f(u.uLight, light.x, light.y + OVER - 60);
    for (const [g, v, s] of [[bg, ub, SB], [gl, u, S]]) { g.uniform2f(v.uRes, W, H); g.uniform1f(v.uS, s); g.uniform1f(v.uT, time % 1000); g.drawArrays(g.TRIANGLES, 0, 3); }
  }
  for (const c of [canvas, back]) c.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; document.documentElement.classList.remove('gl'); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; } }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; });

  return {
    redraw, resize, frame,
    // cambia il colore di un pannello con un'onda che parte da (x, y)
    flood(el, name, x, y) {
      const p = panels.find(q => q.el === el); if (!p) return;
      if (p.goal) p.a = p.b;
      p.b = tint(name); p.wave = [x, y, 1]; p.goal = Math.hypot(el.offsetWidth, el.offsetHeight) + 60;
    },
    stats: () => ({ S, quality, W, H }),
  };
}
