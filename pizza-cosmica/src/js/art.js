// Pixel art hecho por código: paletas estilo 16 bits, tramado Bayer y sprites cacheados.
const INK = '#2a1626';
const R = { // rampas de color, de oscuro a claro
  wood: ['#4a2320', '#7a3f28', '#a8623a', '#d08e4e', '#efbf78'], red: ['#5e1026', '#9c1c30', '#d6342f', '#f2643c', '#ffa066'],
  cream: ['#a87850', '#d9ae78', '#f4d9a4', '#fff0cc', '#fffbe8'], cheese: ['#b8640f', '#e8941f', '#ffc43a', '#ffe070', '#fff3b0'],
  green: ['#173f33', '#27683c', '#4c9a3f', '#8cc84b', '#cdee7a'], steel: ['#262a48', '#454f74', '#7384a6', '#a9bccf', '#e4f0f4'],
  night: ['#0d0a22', '#1c1540', '#33246a', '#5b3d9c', '#9a6fd8'], brick: ['#4e1c24', '#80302c', '#ad4a36', '#d06a45', '#eb9560'],
  skin: ['#8a4a34', '#c97f55', '#f0b283', '#ffd2a6', '#ffe6c8'], gold: ['#8a4a08', '#d08a12', '#ffc928', '#ffec7a', '#fffbd6'],
  blue: ['#17224f', '#24468c', '#3a7ccb', '#6fb7ec', '#bfe8fb'], pink: ['#6b1650', '#b02a78', '#ee5a9c', '#ff9cc0', '#ffd6e2'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const SKINS = [['#c97f55', '#f7c39a', '#ffdfc0'], ['#b06a42', '#e5a673', '#f8c79a'], ['#8a4e30', '#c4834f', '#dca06c'], ['#5a3024', '#8c5438', '#a96e4a'], ['#e07a10', '#ffc23a', '#fff0a0'], ['#2f7a4a', '#68c26a', '#a8ea8a'], ['#4a3aa0', '#8a7af0', '#cabfff']];

function mk(w, h, draw) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const g = new Pen(c.getContext('2d', { willReadFrequently: false })); if (draw) draw(g, c.width, c.height); return c; }
const rgbaC = new Map(), rgba = c => { let v = rgbaC.get(c); if (v === undefined) { const q = hex(c); if (rgbaC.size > 5000) rgbaC.clear(); rgbaC.set(c, v = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0); } return v; };
class Pen {
  constructor(ctx) { this.c = ctx; ctx.imageSmoothingEnabled = false; }
  r(x, y, w, h, c) { this.c.fillStyle = c; this.c.fillRect(x | 0, y | 0, w | 0, h | 0); return this; }
  // Dentro de px() los g.p() van a un buffer: mucho más rápido para dibujos píxel a píxel
  px(f) {
    const { width: w, height: h } = this.c.canvas, t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'), d = x.createImageData(w, h), u = new Uint32Array(d.data.buffer), old = this.p;
    this.p = (a, b, c) => { a |= 0; b |= 0; if (a >= 0 && b >= 0 && a < w && b < h) u[b * w + a] = rgba(c); return this; }; f(this); delete this.p; x.putImageData(d, 0, 0); this.c.drawImage(t, 0, 0); return this;
  }
  p(x, y, c) { this.c.fillStyle = c; this.c.fillRect(x | 0, y | 0, 1, 1); return this; }
  e(cx, cy, rx, ry, c) { // elipse sin suavizado
    this.c.fillStyle = c; for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y - cy) / (ry + .35)) ** 2; if (k <= 0) continue; const w = Math.round((rx + .2) * Math.sqrt(k)); if (!w && ry > 3) continue; this.c.fillRect(Math.round(cx - w), y, w * 2 + 1, 1); } return this;
  }
  ring(cx, cy, rx, ry, c, th = 1, a0 = 0, a1 = 7) { const n = Math.ceil(Math.max(rx, ry) * 7); this.c.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; if (a < a0 || a > a1) continue; this.c.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), th, th); } return this; }
  l(x0, y0, x1, y1, c, th = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = (th - 1) >> 1; this.c.fillStyle = c; for (let i = 0; i <= n; i++) this.c.fillRect(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, th, th); return this; }
  limb(x0, y0, x1, y1, c, th) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0; for (let i = 0; i <= n; i++) this.e(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th, th, c); return this; }
  poly(pts, c) { // relleno por barrido
    this.c.fillStyle = c; let a = 1e9, b = -1e9; for (const p of pts) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let y = Math.floor(a); y <= b; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + (y - y0) / (y1 - y0) * (x1 - x0)); } xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) this.c.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1); } return this;
  }
  grad(x, y, w, h, cols) { // degradé vertical tramado
    const n = cols.length - 1; for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * n, k = Math.min(n - 1, Math.floor(t)), f = t - k; this.r(x, y + j, w, 1, cols[k]); if (f > 0) { this.c.fillStyle = cols[k + 1]; for (let q = 0; q < 4; q++) if (f > BAYER[((y + j) & 3) * 4 + q]) for (let i = (q - (x & 3) + 4) & 3; i < w; i += 4) this.c.fillRect(x + i, y + j, 1, 1); } } return this;
  }
  dith(x, y, w, h, c, d = .5) { this.c.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d > BAYER[((y + j) & 3) * 4 + ((x + i) & 3)]) this.c.fillRect(x + i, y + j, 1, 1); return this; }
  spr(rows, pal, x = 0, y = 0) { rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = pal[s[i]]; if (c) this.p(x + i, y + j, c); } }); return this; }
  img(c, x, y) { this.c.drawImage(c, Math.round(x), Math.round(y)); return this; }
  outline(col = INK) { // contorno exterior de 1px alrededor de lo dibujado
    const { width: w, height: h } = this.c.canvas, d = this.c.getImageData(0, 0, w, h), a = d.data, o = []; const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 40;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!A(x, y) && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) o.push(x, y);
    this.c.fillStyle = col; for (let i = 0; i < o.length; i += 2) this.c.fillRect(o[i], o[i + 1], 1, 1); return this;
  }
}
function noise(x, y, s = 1) { // ruido de valor suave
  const h = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
}
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
const tint = (src, col, a) => mk(src.width, src.height, g => { g.img(src, 0, 0); g.c.globalCompositeOperation = 'source-atop'; g.c.globalAlpha = a; g.r(0, 0, src.width, src.height, col); });
const flip = src => mk(src.width, src.height, g => { g.c.translate(src.width, 0); g.c.scale(-1, 1); g.c.drawImage(src, 0, 0); });

// ---------- Fuente de mapa de bits (se rasteriza una vez desde Press Start 2P) ----------
const Font = {
  cache: new Map(),
  glyph(ch, col) {
    const k = ch + col; let c = this.cache.get(k); if (c) return c;
    c = mk(8, 11, g => { g.c.font = '8px "PS2P", monospace'; g.c.textBaseline = 'alphabetic'; g.c.fillStyle = '#fff'; g.c.fillText(ch, 0, 10); if (ch === 'm') g.c.clearRect(0, 0, 8, 11), g.r(0, 4, 6, 1, '#fff').r(0, 5, 2, 4, '#fff').r(3, 5, 1, 4, '#fff').r(5, 5, 2, 4, '#fff'); const d = g.c.getImageData(0, 0, 8, 11), [r, gg, b] = hex(col); for (let i = 0; i < d.data.length; i += 4) { const on = d.data[i + 3] > 110; d.data[i] = r; d.data[i + 1] = gg; d.data[i + 2] = b; d.data[i + 3] = on ? 255 : 0; } g.c.putImageData(d, 0, 0); });
    if (this.cache.size > 1500) this.cache.clear(); this.cache.set(k, c); return c;
  },
  text(ctx, s, x, y, col = '#ffffff', { align = 0, out = null } = {}) {
    s = String(s); x = Math.round(x - s.length * 8 * align); y = Math.round(y - 3);
    if (out) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) for (let i = 0; i < s.length; i++) if (s[i] !== ' ') ctx.drawImage(this.glyph(s[i], out), x + i * 8 + dx, y + dy);
    for (let i = 0; i < s.length; i++) if (s[i] !== ' ') ctx.drawImage(this.glyph(s[i], col), x + i * 8, y);
  },
};

// ---------- Ingredientes ----------
const ST = {
  oliva: g => g.spr([' gg ', 'gHhg', 'ghrg', ' gg '], { g: '#4d7a24', h: '#86b534', H: '#cbe37a', r: '#d8362f' }),
  negra: g => g.spr([' kk ', 'kK k', 'k  k', ' kk '], { k: '#2c1c30', K: '#6a5270' }),
  cebolla: g => g.spr([' www  ', 'w   v ', 'w    v', ' v  vw', '  vv  '], { w: '#fffbe8', v: '#cf9ccf' }),
  tomate: g => g.spr([' rrrrr ', 'rtTtTtr', 'rTytyTr', 'rtTtTtr', ' rrrrr '], { r: '#b81f2a', t: '#f2643c', T: '#ff8a5a', y: '#ffe070' }),
  ajo: g => g.spr(['ww', ' w'], { w: '#fffdf0' }),
  jamon: g => g.spr([' ppppp', 'pPPPpp', 'ppPPp ', ' qqq  '], { p: '#f08a94', P: '#ffb9bb', q: '#c95a6c' }),
  morron: g => g.spr(['rr   ', ' rRr ', '  rRr', '   rr'], { r: '#c2182b', R: '#ff5a44' }),
  calabresa: g => g.spr([' rrrr ', 'roOoor', 'rOooRr', 'rooOor', ' rrrr '], { r: '#8e1a22', o: '#d8402c', O: '#ff8a55', R: '#a82a26' }),
  roque: g => g.spr([' bb ', 'bBwb', ' bb '], { b: '#4a6a9a', B: '#7fa3c4', w: '#dfe9ee' }),
  gota: g => g.spr([' yyy ', 'yYYyy', ' yyy '], { y: '#ffe9a0', Y: '#fffbe0' }),
  albahaca: g => g.spr([' gg  ', 'gGGg ', 'gGHGg', ' gGgg'], { g: '#1f6a35', G: '#3f9a3f', H: '#8cc84b' }),
  rucula: g => g.spr(['g  g ', 'gGgGg', ' GHG ', 'gGg g', ' g   '], { g: '#27683c', G: '#4c9a3f', H: '#a4d65a' }),
  crudo: g => g.spr([' ccCc ', 'cCwCcc', 'ccCwCc', ' cccc '], { c: '#b03a4a', C: '#e06a70', w: '#ffd6cc' }),
  huevo: g => g.spr(['  wwww  ', ' wWWWWw ', 'wWWyyWWw', 'wWyYYyWw', ' wWyyWw ', '  wwww  '], { w: '#dfe6ea', W: '#ffffff', y: '#f59a1a', Y: '#ffd24a' }),
  anana: g => g.spr([' yyyy ', 'yYYYYo', 'yYyyYo', ' oooo '], { y: '#ffc928', Y: '#fff08a', o: '#d98a12' }),
  cereza: g => g.spr([' rr ', 'rRrr', 'rrrr', ' rr '], { r: '#c2182b', R: '#ff9a9a' }),
  aji: g => g.spr(['g      ', 'grr    ', ' rRrr  ', '  rrRrr', '     rr'], { g: '#4c9a3f', r: '#e01a1a', R: '#ff7a5a' }),
  trufa: g => g.spr([' kkk ', 'kbKbk', 'kKbKk', ' kkk '], { k: '#241820', b: '#5a4238', K: '#3a2a2c' }),
  brillo: g => g.spr(['  w  ', '  w  ', 'wwWww', '  w  ', '  w  '], { w: '#fff6c0', W: '#ffffff' }),
  radio: g => g.spr([' gg ', 'gGGg', 'gGWg', ' gg '], { g: '#3fd03a', G: '#a8ff4a', W: '#ffffff' }),
  lava: g => g.spr([' kkk ', 'koYok', 'kYokk', ' kkk '], { k: '#3a3440', o: '#ff6a1a', Y: '#ffd24a' }),
  estre: g => g.spr([' p ', 'pWp', ' p '], { p: '#b98aff', W: '#ffffff' }),
  cubo: g => g.spr(['mmmm', 'mccm', 'mcym', 'mmmm'], { m: '#ff2fd0', c: '#20f0ff', y: '#fff04a' }),
};
const LOOK = { // aspecto de cada receta
  muzza: { tops: ['oliva'], n: 8 }, fugazzeta: { sauce: '#ffe6a0', cheese: ['#e0b060', '#ffe6a0', '#fff6cf'], tops: ['cebolla'], n: 12 },
  napo: { tops: ['tomate', 'ajo', 'tomate', 'albahaca'], n: 12 }, jamon: { tops: ['jamon', 'morron'], n: 12 }, calabresa: { tops: ['calabresa'], n: 10 },
  roque: { cheese: ['#c9b070', '#f0e0a8', '#fff8dc'], tops: ['roque', 'roque', 'negra'], n: 14 }, cuatro: { cheese: ['#e8941f', '#ffd24a', '#fff3b0'], tops: ['gota', 'albahaca', 'gota', 'roque'], n: 13 },
  rucula: { tops: ['rucula', 'crudo', 'rucula'], n: 14 }, huevo: { tops: ['huevo', 'huevo', 'morron'], n: 6 }, anana: { tops: ['anana', 'anana', 'cereza'], n: 11 },
  diabla: { sauce: '#8a0a14', cheese: ['#a81a10', '#f0501a', '#ff9a3a'], tops: ['aji'], n: 11 }, trufa: { cheese: ['#a87838', '#e6c98a', '#fff3d2'], tops: ['trufa', 'trufa', 'albahaca'], n: 12 },
  oro: { crust: ['#8a4a08', '#d08a12', '#ffc928', '#ffec7a', '#fffbd6'], sauce: '#d08a12', cheese: ['#e0a018', '#ffd83a', '#fff8b8'], tops: ['brillo'], n: 7 },
  radio: { crust: ['#2a4a2a', '#4a7a2a', '#8ab83a', '#c8e85a', '#f0ff9a'], sauce: '#1a6a2a', cheese: ['#4ac02a', '#9aff3a', '#e6ff9a'], tops: ['radio'], n: 9 },
  meteoro: { crust: ['#241f2c', '#3f3848', '#5f566a', '#857a8c', '#b5aab8'], sauce: '#7a1a0a', cheese: ['#4a3a44', '#ff7a1a', '#ffd24a'], tops: ['lava'], n: 11 },
  negro: { crust: ['#2a1060', '#5a2ab0', '#a45aff', '#e0a0ff', '#ffffff'], sauce: '#0a0414', cheese: ['#05020c', '#120824', '#2a1450'], tops: ['estre'], n: 9 },
  anti: { crust: ['#0a3a5a', '#1a7a9a', '#3ac0d8', '#9af0f8', '#ffffff'], sauce: '#1ab0b8', cheese: ['#1a3ac0', '#3a6aff', '#a0c8ff'], tops: ['estre', 'cubo'], n: 11 },
  glitch: { crust: ['#1a0a2a', '#ff2fd0', '#20f0ff', '#fff04a', '#ffffff'], sauce: '#101020', cheese: ['#20f0ff', '#101020', '#ff2fd0'], tops: ['cubo'], n: 11 },
  final: { crust: ['#ff5a9a', '#ffb03a', '#fff27a', '#8affc0', '#ffffff'], sauce: '#ffd6f0', cheese: ['#ffb0e0', '#fff8d0', '#ffffff'], tops: ['brillo', 'estre', 'brillo'], n: 12 },
};
const CRUST = ['#8a4a20', '#c07a34', '#e6ab58', '#f8d48c', '#fff0c4'], RAW = ['#b08a5a', '#d8b884', '#f0dcae', '#fbf0d2', '#fffaec'];
const pzCache = new Map();
// o: dough 0..1 (bollo → disco), sauce, cheese, tops 0..1, baked, rx, ry
function pizzaSprite(recipe, o = {}) {
  const { rx = 36, ry = 17, sauce = 1, cheese = 1, tops = 1, baked = 1, th = 4 } = o, k = [recipe, rx, ry, sauce, cheese, tops, baked, th].join(); let c = pzCache.get(k); if (c) return c;
  const L = LOOK[recipe] || LOOK.muzza, cr = baked ? (L.crust || CRUST) : (L.crust ? L.crust.map(q => mix(q, '#fff0d8', .25)) : RAW), ch = L.cheese || ['#e8941f', '#ffd45a', '#fff0a8'], sc = L.sauce || '#cf2e28';
  const seed = recipe.length * 7 + recipe.charCodeAt(0), sm = rx < 20;
  c = mk(rx * 2 + 5, ry * 2 + th + 5, (g, w, h) => {
    const cx = rx + 2, cy = ry + 2, sp = (rx / 36);
    for (let i = th; i > 0; i--) g.e(cx, cy + i, rx, ry, i > th - 1 ? cr[0] : cr[1]);
    g.px(() => { for (let y = 0; y <= cy + ry; y++) for (let x = 0; x < w; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry; let d = Math.sqrt(nx * nx + ny * ny); if (d > 1.0) continue;
      const wob = (noise(x * .3 / sp, y * .6 / sp, seed) - .5) * .07; const dd = d + wob; let col;
      if (dd > .83) { const li = -ny * .75 - nx * .35 + (dd > .95 ? -.45 : dd < .87 ? -.3 : .35) + (noise(x * .5, y * .9, 3) - .5) * .7; col = cr[clamp(Math.round(2 + li * 1.7), baked ? 0 : 1, 4)]; if (baked && noise(x * .35, y * .5, 9) > .8) col = cr[1]; }
      else {
        col = cr[noise(x * .4, y * .7, 5) > .5 ? 2 : 3];
        if (sauce > 0 && noise(x * .13 / sp, y * .26 / sp, seed + 1) * .55 + d * .45 < sauce * .98 + .02) { col = sc; if (noise(x * .5, y, 6) > .68) col = mix(sc, '#ffffff', .16); if (dd > .78) col = mix(sc, '#200008', .22); }
        if (cheese > 0) { const n = noise(x * .16 / sp, y * .32 / sp, seed + 2); if (n * .8 + d * .28 < cheese * .86) { const m = noise(x * .3 / sp, y * .6 / sp, seed + 4); col = m > .64 ? ch[2] : m < (baked ? .3 : .16) ? ch[0] : ch[1]; if (n * .8 + d * .28 > cheese * .86 - .035) col = ch[0]; } }
      }
      g.p(x, y, col);
    } });
    if (tops > 0) { // reparto en espiral de girasol
      const n = Math.round(L.n * (sm ? .55 : 1.35)), q = Math.ceil(n * tops);
      for (let i = 0; i < q; i++) { const a = i * 2.39996 + seed, r = Math.sqrt((i + .6) / n) * .7, t = L.tops[i % L.tops.length], s = stamp(t, sm); g.c.globalAlpha = 1; const X = Math.round(cx + Math.cos(a) * r * rx - s.width / 2), Y = Math.round(cy + Math.sin(a) * r * ry - s.height / 2); if (!sm) { g.c.globalAlpha = .28; g.img(stampSh(t), X, Y + 1); g.c.globalAlpha = 1; } g.img(s, X, Y); }
    }
    if (recipe === 'negro' && cheese > 0) { g.e(cx, cy, rx * .3, ry * .3, '#000000'); g.ring(cx, cy, rx * .34, ry * .34, '#e0a0ff'); g.ring(cx, cy, rx * .5, ry * .48, '#5a2ab0'); }
    if (recipe === 'glitch' && cheese > 0) { const rr = seeded(5); for (let i = 0; i < 7; i++) { const y = (rr() * (h - 6)) | 0, hh = 1 + (rr() * 3 | 0), dx = (rr() * 9 - 4) | 0, d = g.c.getImageData(0, y, w, hh); g.c.clearRect(0, y, w, hh); g.c.putImageData(d, dx, y); } }
    g.outline(baked ? INK : '#7a5038');
  });
  if (pzCache.size > 400) pzCache.clear(); pzCache.set(k, c); return c;
}
const stCache = {};
function stamp(t, small) { const k = t + (small ? 's' : ''); if (stCache[k]) return stCache[k]; const big = mk(8, 6, g => ST[t](g)); return stCache[k] = small ? mk(4, 3, g => { g.c.drawImage(big, 0, 0, 8, 6, 0, 0, 4, 3); }) : big; }
const stampSh = t => stCache['#' + t] || (stCache['#' + t] = tint(stamp(t), '#200010', 1));

// ---------- Personajes ----------
function headPx(g, x, y, sk, hair, style, o = {}) { // cabeza 14x13 mirando a la derecha/frente
  const [s0, s1, s2] = SKINS[sk]; const hd = mix(hair, '#000018', .35), hl = mix(hair, '#ffffff', .25);
  if (style === 'long') { g.r(x - 1, y + 2, 14, 12, hd).r(x, y + 1, 5, 14, hair); }
  g.r(x + 1, y + 1, 12, 12, s1).r(x + 2, y, 10, 14, s1).r(x + 1, y + 9, 3, 4, s0).r(x + 2, y + 13, 9, 1, s0).r(x + 8, y + 2, 3, 3, s2);
  if (o.eyes === 3) { g.r(x + 4, y + 5, 2, 3, '#fff').r(x + 8, y + 5, 2, 3, '#fff').r(x + 6, y + 2, 2, 2, '#fff').p(x + 5, y + 6, INK).p(x + 9, y + 6, INK).p(x + 7, y + 3, INK); }
  else if (o.happy) { g.spr([' k   k ', 'k k k k'], { k: INK }, x + 4, y + 5); }
  else { g.r(x + 5, y + 5, 1, 3, INK).r(x + 10, y + 5, 1, 3, INK); }
  g.r(x + 8, y + 7, 1, 2, s0); if (o.happy) g.r(x + 6, y + 10, 5, 2, '#7a1a28').r(x + 6, y + 10, 5, 1, '#fff'); else g.r(x + 6, y + 10, 4, 1, s0);
  g.p(x + 3, y + 9, '#f08a80').p(x + 11, y + 9, '#f08a80');
  if (style === 'short') g.r(x, y - 1, 13, 4, hair).r(x, y + 2, 3, 5, hair).r(x + 2, y - 2, 9, 1, hair).r(x + 6, y - 1, 5, 1, hl).r(x, y + 5, 2, 2, hd);
  if (style === 'bun') g.r(x, y - 1, 13, 4, hair).r(x, y + 2, 3, 6, hair).e(x + 2, y - 3, 3, 3, hair).r(x + 6, y - 1, 4, 1, hl).p(x + 1, y - 4, hl);
  if (style === 'long') g.r(x, y - 1, 13, 4, hair).r(x + 1, y - 2, 11, 1, hair).r(x + 6, y - 1, 5, 1, hl);
  if (style === 'bald') g.r(x, y + 4, 2, 5, hair).r(x + 7, y + 1, 3, 1, '#fff');
  if (style === 'slick') g.r(x, y - 1, 13, 3, hair).r(x, y + 1, 3, 5, hair).r(x + 3, y - 1, 8, 1, hl).r(x + 9, y + 2, 4, 1, hair);
  if (style === 'spiky') { g.r(x, y, 13, 2, hair).r(x, y + 1, 2, 5, hair); for (let i = 0; i < 4; i++) g.poly([[x + i * 3.4, y + 1], [x + i * 3.4 + 2, y - 5], [x + i * 3.4 + 4, y + 1]], i & 1 ? hl : hair); }
  if (style === 'cap') g.r(x, y - 2, 12, 5, hair).r(x + 9, y + 1, 7, 2, hd).r(x + 2, y - 1, 6, 1, hl);
}
const CUST = [
  { hair: '#5a2e1a', style: 'short', top: '#3a7ccb', leg: '#33415f', sk: 0 }, { hair: '#c4572a', style: 'long', top: '#4c9a3f', leg: '#7a3f28', sk: 0 }, { hair: '#d8d4dc', style: 'bun', top: '#b04a8a', leg: '#5b3d6c', sk: 1, dress: 1 },
  { hair: '#1f1a2a', style: 'spiky', top: '#2a1f3a', leg: '#5a5a72', sk: 1 }, { hair: '#2b2028', style: 'slick', top: '#4a4f6a', leg: '#33364e', sk: 2, tie: '#d6342f' }, { hair: '#d6342f', style: 'cap', top: '#ffc43a', leg: '#24468c', sk: 2 },
  { hair: '#2a1a1a', style: 'long', top: '#f2643c', leg: '#ad4a36', sk: 3, dress: 1 }, { hair: '#e8b23a', style: 'short', top: '#ee5a9c', leg: '#3a7ccb', sk: 0 }, { hair: '#8a8a92', style: 'bald', top: '#7a5a3a', leg: '#4a3a30', sk: 1 },
  { hair: '#2f7fd0', style: 'cap', top: '#a9d8f4', leg: '#24305a', sk: 1, stripes: 1 }, { hair: '#1c1420', style: 'bun', top: '#d9a21b', leg: '#7a3f28', sk: 3 }, { hair: '#7a3f28', style: 'spiky', top: '#5cab45', leg: '#7a6a4a', sk: 0 },
];
const ALIENS = [
  { hair: '#2f8f5b', style: 'none', top: '#6a3fd0', leg: '#33246a', sk: 5, eyes: 3, ant: 1 }, { hair: '#ff3fa4', style: 'spiky', top: '#17c3b2', leg: '#0f6a72', sk: 6 }, { hair: '#cfd6e4', style: 'none', top: '#e4f0f4', leg: '#7384a6', sk: 6, helm: 1 },
  { robot: 1, top: '#a9bccf', leg: '#454f74', sk: 0 }, { hair: '#ffcf3f', style: 'spiky', top: '#f2643c', leg: '#9c1c30', sk: 4 }, { hair: '#5b3d9c', style: 'long', top: '#ffc43a', leg: '#b8640f', sk: 5, eyes: 3 },
];
const CRITIC = { hair: '#2b2028', style: 'slick', top: '#2a2438', leg: '#1f1a2a', sk: 0, critic: 1, tie: '#9c1c30' };
const charCache = new Map();
// cuerpo entero 30x46; frame 0 quieto, 1-2 caminando, 3 festejando
function person(def, frame) {
  const k = def; let a = charCache.get(k); if (!a) charCache.set(k, a = []); if (a[frame]) return a[frame];
  return a[frame] = mk(30, 48, g => {
    const x = 8, y = 9, bob = frame === 1 || frame === 2 ? -1 : 0, by = y + 14 + bob, t0 = mix(def.top, '#100020', .35), t1 = def.top, t2 = mix(def.top, '#ffffff', .25), l0 = mix(def.leg, '#100020', .35);
    const sk = SKINS[def.sk], lf = frame === 1 ? 3 : frame === 2 ? -2 : 0;
    g.r(x + 2 - lf, by + 15, 4, 8 - bob, l0).r(x + 7 + lf, by + 15, 4, 8 - bob, def.leg).r(x + 2 - lf, by + 22 - bob, 6, 2, '#3a2430').r(x + 7 + lf, by + 22 - bob, 6, 2, '#4a3038');
    g.r(x + 1, by, 12, 16, t1).r(x + 1, by, 3, 16, t0).r(x + 9, by + 1, 3, 10, t2).r(x + 1, by + 14, 12, 2, t0);
    if (def.stripes) for (let i = 0; i < 3; i++) g.r(x + 2 + i * 4, by, 2, 14, '#ffffff');
    if (def.dress) g.r(x, by + 12, 14, 7, t1).r(x, by + 12, 3, 7, t0).r(x, by + 18, 14, 1, t2);
    if (def.tie) g.r(x + 6, by, 4, 4, '#fff').r(x + 7, by + 1, 2, 8, def.tie);
    if (frame === 3) g.limb(x + 1, by + 3, x - 4, by - 6, t0, 1).limb(x + 13, by + 3, x + 17, by - 6, t1, 1).e(x - 4, by - 8, 1, 1, sk[1]).e(x + 17, by - 8, 1, 1, sk[1]);
    else { const s = frame === 1 ? 2 : frame === 2 ? -2 : 0; g.r(x - 1, by + 2, 3, 9, t0).r(x - 1 + s, by + 10, 3, 3, sk[0]).r(x + 11, by + 2, 3, 9, t2).r(x + 11 - s, by + 10, 3, 3, sk[1]); }
    if (def.robot) { g.r(x, y + bob, 14, 13, '#a9bccf').r(x, y + bob, 3, 13, '#7384a6').r(x + 3, y + 3 + bob, 10, 5, '#17224f').r(x + 5, y + 4 + bob, 2, 3, frame === 3 ? '#8cff4a' : '#6fb7ec').r(x + 10, y + 4 + bob, 2, 3, frame === 3 ? '#8cff4a' : '#6fb7ec').r(x + 5, y + 10 + bob, 6, 1, '#454f74').r(x + 6, y - 5 + bob, 1, 5, '#454f74').r(x + 5, y - 7 + bob, 3, 3, '#f2643c'); }
    else headPx(g, x, y + bob, def.sk, def.hair, def.style, { eyes: def.eyes, happy: frame === 3 });
    if (def.ant) g.l(x + 3, y - 1 + bob, x + 1, y - 6 + bob, sk[1]).l(x + 10, y - 1 + bob, x + 12, y - 6 + bob, sk[1]).e(x + 1, y - 7 + bob, 1, 1, '#ffe070').e(x + 12, y - 7 + bob, 1, 1, '#ffe070');
    if (def.helm) { g.ring(x + 6.5, y + 6 + bob, 10, 10, '#bfe8fb'); g.l(x + 11, y - 1 + bob, x + 13, y + 2 + bob, '#ffffff'); }
    if (def.critic) { g.r(x - 1, y - 3 + bob, 15, 3, '#9c1c30').r(x + 1, y - 5 + bob, 10, 2, '#9c1c30').r(x + 6, y - 6 + bob, 1, 1, '#5e1026').ring(x + 10, y + 6 + bob, 2, 2, '#ffc928').r(x + 4, y + 9 + bob, 9, 1, '#2b2028').p(x + 3, y + 8 + bob, '#2b2028').p(x + 13, y + 8 + bob, '#2b2028'); g.r(x + 12, by + 7, 7, 8, '#fff0cc').r(x + 13, by + 9, 5, 1, '#a87850').r(x + 13, by + 11, 4, 1, '#a87850'); }
    g.outline();
  });
}
// Busto de cocinero para la cocina y la primera franja (24x30)
const WORK = [[0, '#5a2e1a', '#d6342f'], [2, '#2b2028', '#4c9a3f'], [1, '#c4572a', '#3a7ccb'], [3, '#1c1420', '#ffc43a'], [0, '#8a8a92', '#b04a8a'], [2, '#7a3f28', '#17a3a2']];
const wkCache = {};
function worker(i, fr) {
  const k = i % WORK.length * 4 + fr; if (wkCache[k]) return wkCache[k]; const [sk, hair, ban] = WORK[i % WORK.length], s = SKINS[sk];
  return wkCache[k] = mk(26, 32, g => {
    const y = 9 + (fr & 1);
    g.r(5, y + 14, 16, 12, '#e4e2ee').r(5, y + 14, 4, 12, '#b9b4cc').r(8, y + 14, 10, 3, ban).r(11, y + 16, 4, 3, ban).r(9, y + 19, 8, 7, '#fff').r(12, y + 20, 1, 1, '#8a86a0').r(12, y + 23, 1, 1, '#8a86a0');
    headPx(g, 6, y, sk, hair, 'short', {}); g.r(6, y - 5, 13, 5, '#fff').r(5, y - 8, 15, 5, '#fff').r(6, y - 1, 13, 1, '#b9b4cc').r(5, y - 6, 3, 4, '#d5d2e2');
    const a = fr & 1 ? 2 : 0; g.limb(5, y + 17, 7, y + 22 + a, '#cfcce0', 1).limb(20, y + 17, 18, y + 22 + a, '#fff', 1).e(9, y + 23 + a * .5, 1, 1, s[1]).e(16, y + 23 + a * .5, 1, 1, s[1]); g.outline();
  });
}
function portrait(i) { // retrato de manager 34x34
  const m = MANAGERS[i]; return mk(34, 34, g => {
    const bg = [R.red, R.blue, R.brick, R.green, R.night, R.steel, R.cream, R.pink, R.green, R.blue, R.night, R.night, R.red, R.night, R.night, R.pink][i]; g.grad(0, 0, 34, 34, [bg[1], bg[2], bg[1]]); g.dith(0, 0, 34, 34, bg[3], .12);
    const p = mk(34, 34, q => {
      const t = m.shirt, y = 11; q.r(5, y + 15, 24, 10, t).r(3, y + 18, 28, 8, t).r(3, y + 18, 5, 8, mix(t, '#100020', .35)).r(22, y + 16, 5, 5, mix(t, '#ffffff', .25)).r(13, y + 12, 8, 5, SKINS[m.skin][0]);
      const h = mk(20, 22, z => headPx(z, 3, 7, m.skin, m.hair, m.style, { eyes: i === 13 ? 3 : 0 })); q.c.drawImage(h, 0, 0, 20, 22, 5, 2, 24, 24);
      if ([1, 4, 8, 9].includes(i)) q.r(15, y + 7, 9, 2, m.hair); if ([4, 6, 8, 9].includes(i)) q.r(14, y + 15, 6, 5, '#fff').r(16, y + 16, 2, 9, '#d6342f'); if (i === 5) q.r(6, 4, 22, 5, '#ffc43a').r(5, 8, 25, 2, '#e8941f'); if (i === 11) q.ring(17, 14, 14, 13, '#bfe8fb', 1); if (i === 2) q.r(13, 14, 4, 1, '#c97f55').r(20, 14, 4, 1, '#c97f55'); if (i === 9) q.poly([[9, 26], [12, 26], [26, 34], [22, 34]], '#a9d8f4');
      if (i === 6) q.r(20, 11, 6, 1, '#ffc928').ring(23, 14, 3, 3, '#ffc928'); q.outline();
    }); g.img(p, 0, 0);
    if (i >= 12) g.dith(0, 0, 34, 3, '#ffffff', .3);
  });
}
