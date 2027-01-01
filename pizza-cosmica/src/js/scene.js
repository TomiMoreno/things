// La cocina: escena principal donde se hacen las pizzas a mano.
const Scene = (() => {
  let W = 320, H = 200, cx = 160, cy = 114, t = 0, stage = 0, bgC = null, frontC = null, ovenC = null, shake = 0;
  const parts = [], floats = [], cust = [], boxes = [], flyers = [], slices = [], pinas = [];
  let act = { k: 'idle', t: 0 }, squash = 0, blink = 0, tickle = 0, happy = 0, lastSold = 0, fire = null, fireW = 0, kneadSide = 1, pop = 0, nextTalk = 3;
  const PX = 42, PY = 19;
  const oven = () => ({ x: cx + 70, y: cy - 78, w: 78, h: 84, mx: cx + 109, my: cy - 14 });
  const CHAT = [
    [L('¿Quién dejó la heladera abierta?'), L('Esta masa tiene tu edad.'), L('Yo aprendí mirando.'), L('Queso nunca sobra.')],
    [L('¿Viste este bíceps? Es masa madre.'), L('Tres series de doce grandes.'), L('Me quedó chica la puerta.'), L('Hoy tocan piernas. Y calabresa.')],
    [L('ACTUALIZANDO ORÉGANO: 98%'), L('Tengo wifi. Clave: muzza123'), L('Sentir, no siento. Pero huele bien.'), L('No me mojen con salsa.')],
    [L('El borde es una ilusión.'), L('Inhalá harina. Exhalá pizza.'), L('Todos somos porciones.'), L('Vi el futuro. Era con fainá.')],
  ];
  const pz = () => ({ x: cx, y: cy + 24 });

  function resize(w, h) { W = w; H = h; cx = Math.round(W / 2) + (W > 330 ? 6 : 8); cy = H - (H > 225 && W < 360 ? 106 : 86); bgC = null; fire = null; }
  function setStage(s) { stage = s; bgC = null; }

  // ---------- Decorados ----------
  const TH = [ // colores del mostrador por etapa: tapa, tapa clara, frente, frente oscuro, detalle
    { top: R.wood, front: R.red, trim: '#fff0cc', stripe: true }, { top: R.cream, front: R.green, trim: '#fff0cc', tiles: true }, { top: R.steel, front: R.steel, trim: '#ffc43a', haz: true },
    { top: ['#1a1838', '#2e2a5a', '#4a4488', '#746cc0', '#b0a8f0'], front: R.night, trim: '#ff5ad0', neon: true }, { top: R.cream, front: R.red, trim: '#ffc928', gold: true },
    { top: R.steel, front: ['#d5e2ec', '#8fa6c0', '#c6d6e4', '#e4eef4', '#ffffff'], trim: '#4fd8ff', panel: true }, { top: R.night, front: R.night, trim: '#8cff4a', panel: true }, { top: ['#2a0a4a', '#6a1a9a', '#c03ad8', '#ff7ae8', '#ffe0ff'], front: ['#0a0420', '#1a0a4a', '#2a1a7a', '#4a3ac0', '#8a7aff'], trim: '#ffe070', neon: true },
  ];
  function house(g, x, base, w, h, col, seed) {
    const r = seeded(seed), d = mix(col, '#200830', .35), l = mix(col, '#ffffff', .22); g.r(x, base - h, w, h, col).r(x, base - h, 3, h, l).r(x + w - 4, base - h, 4, h, d).r(x - 1, base - h - 3, w + 2, 3, d).r(x - 1, base - h - 3, w + 2, 1, l);
    for (let yy = base - h + 3; yy < base; yy += 5) if (r() > .4) g.r(x + 3, yy, w - 7, 1, mix(col, '#200830', .1));
    const wc = Math.max(1, Math.floor((w - 6) / 14)); for (let f = 0; f * 22 + 26 < h; f++) for (let i = 0; i < wc; i++) { const wx = x + 5 + i * 14, wy = base - h + 6 + f * 22, sh = pick2(r, ['#27683c', '#24468c', '#d6342f', '#ffc43a', '#17a3a2']); g.r(wx, wy, 9, 12, INK).r(wx + 1, wy + 1, 7, 10, r() > .35 ? '#7fc0e8' : '#ffe9a0').r(wx + 1, wy + 1, 3, 4, '#d6f0fa').r(wx + 4, wy + 1, 1, 10, '#fff0cc').r(wx - 2, wy, 2, 12, sh).r(wx + 9, wy, 2, 12, sh).r(wx - 1, wy + 12, 11, 2, d); if (r() > .6) g.r(wx, wy + 10, 9, 2, '#4c9a3f').p(wx + 2, wy + 9, '#ff5a7a').p(wx + 6, wy + 9, '#ffe070'); }
    const dx = x + (w >> 1) - 5; g.r(dx, base - 18, 11, 18, INK).r(dx + 1, base - 17, 9, 17, d).r(dx + 2, base - 15, 7, 6, '#7fc0e8').p(dx + 8, base - 7, '#ffe070');
  }
  const pick2 = (r, a) => a[Math.floor(r() * a.length)];
  function checker(g, y0, c1, c2, c3) { // piso en perspectiva
    if (Decor.floor()) [c1, c2, c3] = Decor.floor();
    const h = H - y0; g.px(() => { for (let j = 0; j < h; j++) { const z = 40 / (j + 14), row = Math.floor(z * 5.2); for (let i = 0; i < W; i++) { const u = Math.floor((i - cx) * z * .062 + 100); g.p(i, y0 + j, (u + row) & 1 ? c1 : c2); } } }); g.dith(0, y0, W, 5, c3, .5);
  }
  function windowFrame(g, x, y, w, h, inner, fr = R.wood) { g.r(x - 4, y - 4, w + 8, h + 8, INK).r(x - 3, y - 3, w + 6, h + 6, fr[2]).r(x - 3, y - 3, w + 6, 1, fr[4]).r(x - 3, y + h + 2, w + 6, 1, fr[1]); g.img(mk(w, h, inner), x, y); }
  function stars(g, w, h, n, seed) { const r = seeded(seed); for (let i = 0; i < n; i++) { const x = r() * w | 0, y = r() * h | 0, k = r(); g.p(x, y, k > .85 ? '#ffffff' : k > .5 ? '#9ab0f0' : '#5a5aa0'); if (k > .965) g.p(x - 1, y, '#9ab0f0').p(x + 1, y, '#9ab0f0').p(x, y - 1, '#9ab0f0').p(x, y + 1, '#9ab0f0'); } }
  function nebula(g, w, h, cols, seed, sc = .02) { g.px(() => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = noise(x * sc, y * sc * 1.6, seed) * .6 + noise(x * sc * 2.7, y * sc * 4, seed + 1) * .3 + noise(x * sc * 7, y * sc * 9, seed + 2) * .12, q = n * (cols.length + .6) - .6 + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .8; g.p(x, y, cols[clamp(Math.floor(q), 0, cols.length - 1)]); } }); }
  function shelf(g, x, y, w, seed, metal) { const r = seeded(seed), c = metal ? R.steel : R.wood; g.r(x, y, w, 3, c[3]).r(x, y + 2, w, 2, c[1]).r(x + 4, y + 4, 2, 4, c[0]).r(x + w - 6, y + 4, 2, 4, c[0]); let q = x + 3; while (q < x + w - 9) { const k = r(); if (k < .35) { const col = pick2(r, ['#d6342f', '#4c9a3f', '#ffc43a', '#3a7ccb']); g.r(q, y - 10, 8, 10, INK).r(q + 1, y - 9, 6, 9, col).r(q + 1, y - 9, 2, 9, mix(col, '#ffffff', .4)).r(q + 1, y - 6, 6, 3, '#fff0cc'); q += 9; } else if (k < .7) { const col = pick2(r, ['#27683c', '#7a3f28', '#8cc84b']); g.r(q, y - 9, 5, 9, col).r(q + 1, y - 14, 3, 5, col).r(q, y - 9, 1, 9, mix(col, '#ffffff', .5)).r(q + 1, y - 15, 3, 1, '#ffe070').r(q, y - 5, 5, 3, '#fff0cc'); q += 7; } else { g.r(q, y - 7, 7, 7, '#fff0cc').r(q, y - 7, 7, 2, '#c97f55').r(q + 1, y - 4, 5, 3, pick2(r, ['#d6342f', '#ffc43a', '#27683c'])); q += 9; } } }
  const BG = [
    g => { // 0 calle
      const y0 = H - 66; g.grad(0, 0, W, y0, ['#3aa0e8', '#6cc4f4', '#b4e6fa', '#ffeec8']); const cs = ['#f2643c', '#3a7ccb', '#ffc43a', '#4c9a3f', '#ee5a9c', '#17a3a2', '#d6342f', '#9a6fd8'];
      for (let x = -20, i = 0; x < W + 20; i++) { const w = 30 + ((i * 13) % 17); g.r(x, y0 - 62 - ((i * 29) % 26), w, 90, i & 1 ? '#9fc6e6' : '#8ab6dc'); x += w; }
      for (let x = -12, i = 0; x < W; i++) { const w = 32 + ((i * 17) % 20), h = 46 + ((i * 23) % 24); house(g, x, y0, w, h, cs[i % 8], i + 3); x += w + 1; }
      g.r(0, y0, W, 8, '#c9b8b0').r(0, y0, W, 1, '#f0e4d8').r(0, y0 + 7, W, 1, '#7a6470'); g.r(0, y0 + 8, W, H, '#75687c'); const r = seeded(4); for (let j = 0, yy = y0 + 9; yy < H; j++) { const hh = 4 + (j >> 1); for (let x = -((j & 1) * 7); x < W; x += 13 + j) { const c = pick2(r, ['#85778a', '#7d6f83', '#91829a']); g.r(x, yy, 11 + j, hh - 1, c).r(x, yy, 11 + j, 1, mix(c, '#ffffff', .2)); } yy += hh; }
      if (Decor.floor()) { const [a, b, d] = Decor.floor(); g.r(0, H - 30, cx - 50, 26, INK).r(0, H - 29, cx - 51, 24, d); for (let j = 0; j < 2; j++) for (let x = 0, i = 0; x < cx - 53; x += 11, i++) g.r(x, H - 27 + j * 10, Math.min(11, cx - 53 - x), 10, i + j & 1 ? a : b); } // en la vereda, una alfombra
      g.r(18, y0 - 60, 3, 64, '#2b2438').r(12, y0 - 62, 15, 2, '#2b2438').r(15, y0 - 72, 9, 10, '#2b2438').r(16, y0 - 71, 7, 8, '#ffe9a0').r(14, y0 + 2, 11, 3, '#2b2438');
    },
    g => { // 1 pizzería
      const y0 = H - 64; g.grad(0, 0, W, y0 - 38, ['#d9803a', '#eda050', '#f7c078']); for (let y = y0 - 38; y < y0; y += 8) for (let x = -4; x < W; x += 8) { const o = ((x + 4) / 8 + y / 8) & 1; g.r(x, y, 7, 7, o ? '#fff8e8' : '#e6f0dc').r(x, y, 7, 1, '#ffffff').r(x + 7, y, 1, 8, '#b9c4a4').r(x, y + 7, 8, 1, '#b9c4a4'); if (o) g.r(x + 2, y + 2, 3, 3, '#4c9a3f').p(x + 3, y + 3, '#ffe070'); }
      g.r(0, y0 - 42, W, 4, R.wood[2]).r(0, y0 - 42, W, 1, R.wood[4]).r(0, y0 - 39, W, 1, R.wood[0]);
      windowFrame(g, cx - 146, y0 - 104, 54, 50, (q, w, h) => { q.grad(0, 0, w, h, ['#4aa8ea', '#a8e0f8', '#fff0cc']); house(q, 2, h, 24, 32, '#ee5a9c', 5); house(q, 27, h, 26, 38, '#3a7ccb', 8); q.l(10, 0, 0, 18, '#ffffff').l(14, 0, 0, 25, '#ffffff'); });
      for (let i = 0; i < 7; i++) g.r(cx - 150 + i * 9, y0 - 110, 9, 12, i & 1 ? '#fff0cc' : '#d6342f').r(cx - 150 + i * 9, y0 - 98, 9, 2, i & 1 ? '#d9ae78' : '#9c1c30');
      shelf(g, cx - 78, y0 - 74, 46, 3); shelf(g, cx + 26, y0 - 74, 40, 9); g.r(cx + 28, y0 - 116, 34, 26, INK).r(cx + 29, y0 - 115, 32, 24, R.wood[3]).r(cx + 31, y0 - 113, 28, 20, '#24443a'); for (let i = 0; i < 4; i++) g.r(cx + 34, y0 - 110 + i * 4, 10 + (i * 7) % 9, 1, '#e4f0e0').r(cx + 52, y0 - 110 + i * 4, 4, 1, '#ffe070');
      for (let i = 0; i < Math.ceil(W / 14); i++) g.poly([[i * 14, 0], [i * 14 + 12, 0], [i * 14 + 6, 11]], ['#d6342f', '#fff8e8', '#4c9a3f'][i % 3]); g.r(0, 0, W, 1, INK);
      checker(g, y0, '#c9463a', '#f6e2c0', '#7a3f28');
    },
    g => { // 2 cocina industrial
      const y0 = H - 64; g.grad(0, 0, W, y0, ['#3a4468', '#5a6c8e', '#7f95b0']); for (let x = 0; x < W; x += 34) { g.r(x, 0, 1, y0, '#39415f').r(x + 1, 0, 1, y0, '#a9bccf'); for (let y = 6; y < y0; y += 26) g.p(x + 4, y, '#e4f0f4').p(x + 30, y, '#e4f0f4'); }
      for (const [y, c] of [[10, '#d6342f'], [19, '#ffc43a'], [28, '#4c9a3f']]) { g.r(0, y, W, 6, INK).r(0, y + 1, W, 4, c).r(0, y + 1, W, 1, mix(c, '#ffffff', .5)); for (let x = 20; x < W; x += 58) g.r(x, y - 1, 5, 8, INK).r(x + 1, y, 3, 6, R.steel[3]); }
      g.r(0, y0 - 52, W, 14, INK).r(0, y0 - 51, W, 3, R.steel[4]).r(0, y0 - 48, W, 9, '#2b2f4c'); for (let x = 0; x < W; x += 12) g.e(x + 5, y0 - 43, 3, 3, R.steel[2]).p(x + 5, y0 - 44, '#fff');
      for (let i = 0; i < 3; i++) { const x = cx - 130 + i * 24; g.e(x, y0 - 18, 9, 9, INK).e(x, y0 - 18, 8, 8, '#fff8e8').l(x, y0 - 18, x + 4 - i * 4, y0 - 23, '#d6342f').p(x, y0 - 18, INK); }
      checker(g, y0, '#5a6482', '#6f7c9a', '#262a48'); g.r(0, y0, W, 2, '#ffc43a');
    },
    g => { // 3 torre: ciudad de noche
      const y0 = H - 64; g.grad(0, 0, W, y0, ['#120c34', '#2c1a5e', '#6a2c82', '#e0587a', '#ffa86a']); stars(g, W, y0 * .5, 50, 3); g.e(cx - 100, 34, 13, 13, '#ffe9b0').e(cx - 96, 31, 11, 11, '#fff8dc');
      for (const [sd, col, h0] of [[3, '#4a2470', 70], [8, '#2a1650', 46]]) { const r = seeded(sd); for (let x = -5; x < W;) { const w = 14 + r() * 18 | 0, h = h0 + r() * 42 | 0; g.r(x, y0 - h, w, h, col).r(x, y0 - h, 1, h, mix(col, '#ff8ac0', .3)); if (r() > .6) g.r(x + (w >> 1), y0 - h - 9, 1, 9, col).p(x + (w >> 1), y0 - h - 10, '#ff4a4a'); for (let yy = y0 - h + 4; yy < y0; yy += 5) for (let i = x + 3; i < x + w - 3; i += 4) if (r() > .5) g.r(i, yy, 2, 2, r() > .3 ? '#ffd86a' : '#7fd8f0'); x += w + 1; } }
      for (let x = (cx % 76) - 76; x < W; x += 76) g.r(x, 0, 5, y0, '#15102e').r(x + 1, 0, 1, y0, '#5b4a9c'); g.r(0, y0 - 5, W, 5, '#15102e').r(0, y0 - 5, W, 1, '#5b4a9c'); checker(g, y0, '#241d4c', '#332a68', '#0d0a22');
    },
    g => { // 4 palacio
      const y0 = H - 64; g.grad(0, 0, W, y0, ['#7a1a34', '#a8283c', '#c84a48']); for (let y = 6; y < y0; y += 14) for (let x = (y / 14 & 1) * 8; x < W; x += 16) g.p(x, y, '#e8941f').p(x + 1, y + 1, '#e8941f').p(x - 1, y + 1, '#e8941f').p(x, y + 2, '#e8941f');
      for (let x = (cx - 154); x < W + 20; x += 82) { g.r(x - 1, 0, 18, y0, INK).r(x, 0, 16, y0, '#f0e0c8').r(x + 2, 0, 3, y0, '#ffffff').r(x + 7, 0, 1, y0, '#cdb498').r(x + 11, 0, 5, y0, '#cdb498').r(x - 3, y0 - 9, 22, 9, '#e6d2b4').r(x - 3, y0 - 9, 22, 2, '#ffffff').r(x - 3, 8, 22, 6, '#ffc928').r(x - 3, 8, 22, 1, '#fff3b0'); }
      const fx = cx - 118; g.r(fx, 24, 40, 52, INK).r(fx + 1, 25, 38, 50, '#74c0ee').r(fx + 1, 42, 38, 16, '#ffffff'); g.img(pizzaSprite('muzza', { rx: 9, ry: 8, th: 1 }), fx + 9, 41); g.r(fx - 3, 22, 46, 3, '#ffc928');
      g.r(0, 0, W, 5, '#ffc928').r(0, 4, W, 1, '#8a4a08'); checker(g, y0, '#f4e8d8', '#d8b0a0', '#5e1026'); g.poly([[cx - 100, y0], [cx - 70, y0], [cx - 76, H], [cx - 146, H]], '#c21f38');
    },
    g => { // 5 estación
      const y0 = H - 64; g.grad(0, 0, W, y0, ['#8fa6c0', '#c6d6e4', '#8fa6c0']); const wy = 14, wh = y0 - 34; windowFrame(g, 10, wy, W - 20, wh, (q, w, h) => { q.grad(0, 0, w, h, ['#05041a', '#0e0a34', '#1c1454']); stars(q, w, h, 150, 5); const px = w * .34 | 0, py = h + 46; q.e(px, py, 104, 84, '#4a7ad8').e(px, py + 2, 101, 82, CRUST[2]); q.px(() => { for (let y = 0; y < h; y++) for (let x = Math.max(0, px - 100); x < Math.min(w, px + 100); x++) { const d = ((x - px) / 92) ** 2 + ((y - py - 2) / 74) ** 2; if (d < 1) { const n = noise(x * .06, y * .1, 4); q.p(x, y, n > .62 ? '#d6342f' : n > .4 ? '#ffc43a' : n > .25 ? '#ffe070' : '#4c9a3f'); } } }); }, R.steel);
      for (let x = 10 + (W - 20) / 4; x < W - 20; x += (W - 20) / 4) g.r(x, wy, 5, wh, INK).r(x + 1, wy, 3, wh, R.steel[3]); g.r(0, y0 - 16, W, 16, '#5a6c8e').r(0, y0 - 16, W, 1, '#e4f0f4'); checker(g, y0, '#a9bccf', '#c6d6e4', '#454f74');
    },
    g => { // 6 crucero galáctico
      const y0 = H - 64; nebula(g, W, y0, ['#07051c', '#120a38', '#2a1262', '#5a1e8a', '#a8388a', '#f0709a'], 11, .013); stars(g, W, y0, 170, 9); for (let x = (cx % 96) - 96; x < W; x += 96) g.poly([[x, 0], [x + 9, 0], [x + 25, y0], [x + 14, y0]], '#0d0a22').l(x + 9, 0, x + 25, y0, '#5b3d9c'); g.r(0, 0, W, 7, '#0d0a22').r(0, 6, W, 1, '#5b3d9c').r(0, y0 - 10, W, 10, '#0d0a22').r(0, y0 - 10, W, 1, '#9a6fd8'); checker(g, y0, '#1c1540', '#2c2060', '#0d0a22');
    },
    g => { g.r(0, 0, W, H, '#1a0a3a'); }, // 7 se dibuja en vivo
  ];
  function build() {
    bgC = mk(W, H, g => BG[stage](g)); const th = TH[stage], L = cx - 64;
    frontC = mk(W, 100, g => { // mostrador
      const y = 8, d = 42, w = W - L; g.r(L - 2, y - 1, w + 4, d + 6, INK).r(L - 1, y, w + 2, d, th.top[3]); g.dith(L - 1, y, w + 2, 10, th.top[2], .55); g.r(L - 1, y, w + 2, 1, th.top[4]); const r = seeded(8);
      if (stage < 2 || stage === 4) for (let i = 0; i < 40; i++) { const x = L + r() * w | 0; g.r(x, y + 3 + r() * (d - 6), 8 + r() * 26, 1, th.top[2]); } else for (let i = 0; i < 9; i++) g.l(L + i * 40 + 20, y + 1, L + i * 40 - 10, y + d - 1, th.top[4]);
      g.r(L - 1, y + d, w + 2, 4, th.top[2]).r(L - 1, y + d, w + 2, 1, th.top[4]).r(L - 1, y + d + 4, w + 2, 1, INK);
      const fy = y + d + 5, fh = 40; g.r(L + 3, fy, w, fh, INK).r(L + 4, fy, w, fh, th.front[2]).r(L + 4, fy, w, 4, th.front[0]).r(L + 4, fy, 3, fh, th.front[3]);
      if (th.stripe) for (let x = L + 7, i = 0; x < W; x += 12, i++) if (i & 1) g.r(x, fy + 4, 12, fh, '#fff0cc').dith(x, fy + 4, 12, 5, '#a87850', .4);
      if (th.tiles) for (let j = 0; j < 4; j++) for (let x = L + 7; x < W; x += 10) g.r(x, fy + 5 + j * 9, 9, 8, (x + j) & 1 ? '#4c9a3f' : '#fff0cc').r(x, fy + 5 + j * 9, 9, 1, '#ffffff');
      if (th.haz) for (let x = L + 7; x < W; x += 16) g.poly([[x, fy + 12], [x + 8, fy + 12], [x + 2, fy + 20], [x - 6, fy + 20]], '#ffc43a').r(x, fy + 24, 1, 14, '#262a48');
      if (th.neon) g.r(L + 7, fy + 8, W, 2, th.trim).dith(L + 7, fy + 5, W, 8, th.trim, .3).r(L + 7, fy + 20, W, 1, mix(th.trim, th.front[0], .5));
      if (th.gold) for (let x = L + 12; x < W; x += 34) g.ring(x + 13, fy + 17, 13, 9, '#ffc928', 1).r(x + 11, fy + 15, 5, 5, '#ffc928').r(x + 12, fy + 16, 2, 2, '#fff3b0');
      if (th.panel) for (let x = L + 10; x < W; x += 28) g.r(x, fy + 7, 24, 24, th.front[1]).r(x + 1, fy + 8, 22, 22, th.front[3]).r(x + 3, fy + 11, 12, 3, th.trim).r(x + 3, fy + 17, 3, 3, '#ff5a44').r(x + 9, fy + 17, 3, 3, '#ffc43a');
    });
    ovenC = mk(90, 100, g => { // horno
      const k = stage < 2 ? 0 : stage < 4 ? 1 : stage === 4 ? 2 : stage < 7 ? 3 : 4, c = [R.brick, R.steel, ['#a8783a', '#d8b884', '#f4e2c4', '#fff4e0', '#ffffff'], ['#24305a', '#3f5a94', '#6f94c8', '#a9d0f0', '#ffffff'], ['#1a0a4a', '#4a1a9a', '#8a3ae0', '#d07aff', '#ffffff']][k], x = 6, y = 14, w = 78, h = 78;
      if (k < 4) g.r(x + 46, 0, 14, 22, c[1]).r(x + 46, 0, 4, 22, c[3]).r(x + 44, 0, 18, 4, c[2]);
      g.e(x + 39, y + 34, 38, 32, c[2]).r(x + 1, y + 34, 77, h - 34, c[2]); g.px(() => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = ((i - 39) / 38.5) ** 2 + ((j - 34) / 33) ** 2; if (j < 34 && d > 1) continue; let q; if (k === 0) { const row = j / 6 | 0, m = (i + (row & 1) * 6) % 12; q = m === 0 || j % 6 === 0 ? c[0] : noise((i + (row & 1) * 6) / 12 | 0, row, 3) > .6 ? c[3] : c[2]; if (j % 6 === 1 && m) q = c[3]; } else { q = i < 14 ? c[3] : i > 62 ? c[1] : c[2]; if (k === 1 && j % 20 === 0) q = c[1]; if (k > 2 && (j % 16 === 0 || i % 26 === 0)) q = c[1]; } if (k === 0 && i > 64) q = mix(q, '#2a0a20', .3); g.p(x + i, y + j, q); } });
      if (k === 0) { g.c.globalCompositeOperation = 'source-atop'; g.dith(x + 12, y + 6, 24, 10, c[4], .22); g.c.globalCompositeOperation = 'source-over'; } if (k === 1) g.r(x + 8, y + 26, 16, 6, '#262a48').r(x + 10, y + 28, 4, 2, '#8cff4a').r(x + 54, y + 22, 14, 10, '#fff8e8').l(x + 61, y + 30, x + 65, y + 24, '#d6342f'); if (k === 2) g.ring(x + 39, y + 34, 36, 30, '#ffc928', 2, 3.2, 6.2).e(x + 39, y + 10, 4, 4, '#ffc928').e(x + 39, y + 10, 2, 2, '#d6342f'); if (k >= 3) for (let i = 0; i < 5; i++) g.r(x + 10 + i * 13, y + 20 + (i % 2) * 4, 5, 2, ['#8cff4a', '#ff5a44', '#4fd8ff', '#ffc43a', '#ff5ad0'][i]);
      g.e(x + 39, y + 52, 26, 20, c[4]).r(x + 13, y + 52, 53, 20, c[4]).e(x + 39, y + 53, 23, 17, INK).r(x + 16, y + 53, 47, 19, INK); g.r(x + 8, y + 72, 63, 5, c[3]).r(x + 8, y + 76, 63, 2, c[0]); g.outline();
    });
  }
  // Fondo psicodélico: plasma en vivo a baja resolución
  let plC = null, plD = null; const PLP = ['#12063a', '#2a0f6a', '#5a1ea8', '#a02ad0', '#f04ac0', '#ff8a7a', '#ffd86a', '#8affd0', '#3aa0ff', '#2a2ac0'].map(hex);
  function plasma(c) {
    const w = Math.ceil(W / 3), h = Math.ceil(H / 3); if (!plC || plC.width !== w || plC.height !== h) { plC = mk(w, h); plD = plC.getContext('2d').createImageData(w, h); } const d = plD.data; let i = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.sin(x * .09 + t * .6) + Math.sin(y * .13 - t * .45) + Math.sin((x + y) * .06 + t * .3) + Math.sin(Math.hypot(x - w / 2, y - h / 2) * .16 - t * 1.1); const q = PLP[Math.floor((v + 4) * 1.9 + BAYER[(y & 3) * 4 + (x & 3)] * .9 + t * .25) % PLP.length]; d[i++] = q[0] * .62; d[i++] = q[1] * .62; d[i++] = q[2] * .7; d[i++] = 255; }
    plC.getContext('2d').putImageData(plD, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(plC, 0, 0, w * 3, h * 3);
  }
  const cloud = mk(46, 16, g => { g.e(12, 10, 10, 5, '#fff').e(24, 8, 11, 7, '#fff').e(35, 11, 9, 4, '#fff').r(6, 12, 34, 3, '#d6ecf8'); });
  const smallPz = (id, rx = 13) => pizzaSprite(id, { rx, ry: Math.round(rx * .5), th: 2 });
  function behind(g) { // detalles animados del fondo
    const c = g.c, y0 = H - 64;
    if (stage === 0) for (let i = 0; i < 4; i++) c.drawImage(cloud, Math.round((i * 117 + t * (3 + i)) % (W + 60)) - 50, 8 + (i * 23) % 40);
    if (stage === 0) { const a = cx - 70, w = W - a, y = cy - 92; g.r(a + 4, y + 16, 3, 92, '#7a3f28'); for (let x = 0, i = 0; x < w; x += 13, i++) { g.r(a + x, y, 13, 14, i & 1 ? '#fff0cc' : '#d6342f').e(a + x + 6, y + 14, 6, 3, i & 1 ? '#fff0cc' : '#d6342f').r(a + x, y + 10, 13, 2, i & 1 ? '#d9ae78' : '#9c1c30'); } g.r(a, y - 1, w, 2, INK); }
    if (stage === 1) { for (let i = 0; i < 4; i++) { const x = cx - 150 + i * 88, s = Math.sin(t * 1.2 + i) * 1.5; g.r(x, 0, 1, 16, INK).poly([[x - 9 + s, 25], [x - 3 + s, 15], [x + 4 + s, 15], [x + 10 + s, 25]], '#d6342f').r(x - 8 + s, 24, 18, 2, '#ffe070'); } }
    if (stage === 2) for (let i = 0; i < W / 40 + 1; i++) c.drawImage(smallPz(RECIPES[i % Math.min(8, Game.S.recipes.length)].id, 11), Math.round((i * 40 + t * 22) % (Math.ceil(W / 40 + 1) * 40)) - 30, y0 - 62);
    if (stage === 3) { const on = Math.sin(t * 9) > -.95; if (!S().dec.cartel && !S().dec.name) Font.text(c, L('PIZZA'), cx + 20, 16, on ? '#ff5ad0' : '#6a2c82', { align: .5, out: on ? '#5a1060' : '#1c1540' }); Font.text(c, L('24 HS'), cx + 20, 28, on ? '#4fd8ff' : '#33246a', { align: .5 }); for (let i = 0; i < 3; i++) { const x = (t * (18 + i * 9) + i * 140) % (W + 40) - 20; g.r(x, 44 + i * 13, 7, 3, INK).p(x, 45 + i * 13, '#ff5a44').p(x + 6, 45 + i * 13, '#ffffff'); } }
    if (stage === 5 || stage === 6) { const r = seeded(77); for (let i = 0; i < 26; i++) { const z = .3 + r(), x = W - ((t * 26 * z * (stage === 6 ? 3 : .5) + r() * W * 2) % (W + 20)), y = 16 + r() * (y0 - 60); g.r(x, y, stage === 6 ? 3 + z * 5 : 1, 1, '#ffffff'); } if (stage === 5) { const x = (t * 9) % (W + 60) - 30; c.drawImage(smallPz('muzza', 9), Math.round(x), 24 + Math.sin(t) * 3); } }
    if (stage === 6) for (let i = 0; i < 3; i++) { const x = W - ((t * (14 + i * 7) + i * 170) % (W + 80)) + 30; c.drawImage(smallPz(['meteoro', 'negro', 'oro'][i], 12 + i * 3), Math.round(x), 18 + i * 21); }
    if (stage === 7) { plasma(c); for (let i = 0; i < 7; i++) { const a = t * .2 + i * .9, x = cx + Math.cos(a) * (W * .44) - 14, y = 48 + Math.sin(a * 1.7 + i) * 34; c.drawImage(smallPz(RECIPES[(i * 5 + 2) % 18].id, 10 + (i % 3) * 5), Math.round(x), Math.round(y)); } g.r(0, y0, W, H - y0, '#12063a'); for (let j = 0; j < 9; j++) { const y = y0 + ((j * j * 1.1 + (t * 8 % 9)) | 0); if (y < H) g.r(0, y, W, 1, j & 1 ? '#f04ac0' : '#3aa0ff'); } for (let i = -9; i < 10; i++) g.l(cx + i * 16, y0, cx + i * 62, H, '#a02ad0'); }
    Decor.behind(g, { W, cx, cy, t, stage });
    // mesada trasera y empleados
    const n = Math.min(3, Game.S.b[0]), th = TH[stage]; if (n) { const by = cy - 10; [[-86, 0], [-54, 1], [46, 2]].slice(0, n).forEach(([dx, i]) => { const f = Math.floor(t * (T.spicy ? 9 : 3.2) + i * .7) & 1; c.drawImage(worker(i, f), cx + dx - 6, by - 26); g.r(cx + dx - 10, by, 36, 33, INK).r(cx + dx - 9, by + 1, 34, 31, th.top[1]).r(cx + dx - 9, by + 1, 34, 6, th.top[2]).r(cx + dx - 9, by + 1, 34, 2, th.top[4]); g.e(cx + dx + 7, by, 6 + f, 3 - f, '#f0dcae').e(cx + dx + 6, by - 1, 3, 1, '#fffaec'); }); }
  }

  // ---------- El nono ----------
  function hands() { // posición de las manos según la acción
    const p = pz(), a = act.t, k = act.k; let L = [cx - 34, cy + 12], Rr = [cx + 34, cy + 12], tool = null, lean = Math.sin(t * 2) * .8;
    if (k === 'knead') { const q = Math.sin(Math.min(1, a / .16) * Math.PI); L = [p.x - 12 - kneadSide * 5, p.y - 9 + q * 7]; Rr = [p.x + 12 - kneadSide * 5, p.y - 9 + (1 - q) * 2 + q * 7]; lean = q * 4; }
    if (k === 'sauce') { const q = a * 22; Rr = [p.x + 9 + Math.cos(q) * 15, p.y - 15 + Math.sin(q) * 5]; tool = 'ladle'; lean = 2; }
    if (k === 'cheese') { const q = Math.sin(a * 40) * 4; L = [p.x - 15 + q, p.y - 22]; Rr = [p.x + 15 + q, p.y - 22]; lean = 1; }
    if (k === 'top') { const q = Math.sin(a * 28); L = [p.x - 17, p.y - 14 - q * 5]; Rr = [p.x + 17, p.y - 14 + q * 5]; lean = 1; }
    if (k === 'send') { const q = Math.min(1, a / .2); L = [cx + 4 + q * 16, cy + 8 - q * 4]; Rr = [cx + 28 + q * 20, cy + 4 - q * 12]; tool = 'pala'; }
    if (k === 'cheer') { const q = Math.sin(a * 18) * 3; L = [cx - 34, cy - 44 + q]; Rr = [cx + 34, cy - 44 - q]; }
    return { L, R: Rr, tool, lean };
  }
  let form = 0, evo = null; // evo: la evolución en curso, parpadeando entre la forma vieja y la nueva
  function pose() {
    const h = hands(), lv = T.spicy ? T.spicy.lv : 0, k = lv >= 2 ? 'hot' : happy > 0 || act.k === 'cheer' || tickle > 0 ? 'happy' : blink < .12 ? 'blink' : 'n';
    return [{ f: form, cx, cy, y: cy + h.lean, t, k, st: stage, lv, act: act.k, wob: tickle > 0 ? Math.sin(t * 40) * 1.5 : 0, halo: S().tot.asc > 0 || stage === 7, gear: S().eq }, h];
  }
  function nono(g) {
    const [o] = pose(); Nono.figure(g, o); const y = o.y - Nono.lift(form, t);
    if (T.spicy) for (let i = 0; i < 2; i++) if (Math.random() < .3) parts.push({ k: 'puff', x: cx + (i ? 17 : -17), y: y - 48, vx: (i ? 1 : -1) * rnd(20, 45), vy: -12, l: .5, c: '#ffffff', s: 2 });
    const b = Nono.base(form); if (b >= 5 && b < 10 && Math.random() < .04) burst(5, () => ({ x: cx + 30, y: y - 24, vx: rnd(-40, 60), vy: rnd(-70, 0), g: 260, l: rnd(.2, .4), c: pick(['#ffe070', '#ffffff', '#4fd8ff']), s: 1 }));
    if ((b >= 10 || Nono.hover(form) || form >= 19 && form <= 20) && Math.random() < .3) burst(1, () => ({ k: 'star', x: cx + rnd(-50, 50), y: y + rnd(-50, 6), vx: 0, vy: -18, l: .9, c: form === 11 || form === 20 ? pick(['#8ae8ff', '#ff7ae8']) : '#ffe070' }));
  }
  function arms(g) { const [o, h] = pose(); Nono.front(g, o, h); }
  let evC = null;
  function evolving(g, dt) {
    evo.t += dt; const q = evo.t / evo.dur, blinkN = Math.floor(Math.pow(q, 2) * 22), real = form; if (!evC || evC.width !== W || evC.height !== H) evC = mk(W, H);
    form = blinkN & 1 ? evo.to : evo.from; const x = evC.getContext('2d'), e = new Pen(x); x.clearRect(0, 0, W, H); nono(e); arms(e); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; form = real;
    g.c.globalAlpha = .35 * Math.min(1, q * 3); g.r(0, 0, W, H, '#1c0a3a'); g.c.globalAlpha = 1;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * .8, r = 30 + q * 60; g.l(cx + Math.cos(a) * r, cy - 44 + Math.sin(a) * r, cx + Math.cos(a) * (r + 16 + q * 30), cy - 44 + Math.sin(a) * (r + 16 + q * 30), i & 1 ? '#ffe070' : '#ffffff', 2); }
    g.c.drawImage(evC, 0, 0);
    if (evo.dur > 1.5) { Font.text(g.c, L('¿Qué?'), W / 2, 40, '#ffffff', { align: .5, out: INK }); Font.text(g.c, L('¡El nono está'), W / 2, 53, '#ffffff', { align: .5, out: INK }); Font.text(g.c, L('evolucionando!'), W / 2, 65, '#ffe070', { align: .5, out: INK }); }
    if (q >= 1) { form = evo.to; const f = FORMS[form], first = evo.dur > 1.5; evo = null; shake = 6; happy = 1.4; act = { k: 'cheer', t: 0 }; burst(70, i => ({ k: i & 1 ? 'star' : 0, x: cx, y: cy - 40, vx: Math.cos(i) * rnd(40, 190), vy: Math.sin(i) * rnd(40, 170), g: 60, l: rnd(.5, 1.3), c: pick(['#ffe070', '#ffffff', '#ff8a1f', '#4fd8ff']), s: 2 })); if (first) say(f.line, 4); Game.emit('evolved', { form, first }); }
  }
  // Globo de diálogo del nono
  let line = '', lineT = 0, chatT = 40; const say = (s, d = 3) => { line = s; lineT = d; };

  // ---------- Pizza en la mesada ----------
  function dough(g) {
    const s = Game.S.prog, p = pz(), c = g.c, q = squash > 0 ? Math.sin(squash / .18 * Math.PI) : 0; g.c.globalAlpha = .25; g.e(p.x + 1, p.y + 6, s < 3 ? [19, 28, 37][s] : PX + 2, s < 3 ? [9, 11, 14][s] : PY - 2, '#200818'); g.c.globalAlpha = 1;
    // harina en la mesada
    const r = seeded(5); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 1.05 + r() * .35; g.p(p.x + Math.cos(a) * PX * d, p.y + Math.sin(a) * PY * d, '#fffdf4'); }
    if (s < 3) { const rx = Math.round([15, 24, 33][s] + q * 5), ry = Math.round([12, 13, 15][s] - q * 3), y = p.y + [1, 2, 1][s]; g.e(p.x, y + 2, rx + 1, ry + 1, INK).e(p.x, y + 2, rx, ry, RAW[0]).e(p.x, y, rx, ry, RAW[2]).e(p.x - 2, y - 2, rx - 4, ry - 4, RAW[3]).e(p.x - rx * .3, y - ry * .4, rx * .32, ry * .25, '#ffffff'); if (s) for (let i = 0; i < 4; i++) g.e(p.x - rx * .5 + i * rx * .34, y + (i & 1) * 4 - 1, 2, 1, RAW[1]); }
    else { const k = act.t, sp = pizzaSprite(Game.S.recipe, { rx: PX, ry: PY, sauce: s >= 4 ? 1 : 0, cheese: s >= 5 ? 1 : 0, tops: 0, baked: 0 }); c.drawImage(sp, p.x - PX - 2, Math.round(p.y - PY - 2 + q * 1.5)); }
    if (pop > 0) g.ring(p.x, p.y, PX + (1 - pop / .25) * 14, PY + (1 - pop / .25) * 7, '#ffffff', 1);
  }
  function ovenDraw(g) {
    const o = oven(), c = g.c, sp = T.spicy ? T.spicy.lv : 0, fc = stage >= 7 ? ['#3a1a9a', '#a02ad0', '#ff7ae8', '#ffffff'] : stage >= 5 ? ['#1a3aa0', '#3a8aff', '#8ae8ff', '#ffffff'] : ['#9c1c10', '#f0501a', '#ffb02a', '#fff3b0'];
    c.drawImage(ovenC, o.x - 6, o.y - 8); const bx = o.mx - 24, by = cy - 4; // boca
    for (let i = 0; i < 47; i += 2) { const h = 7 + noise(i * .16, t * 5, 3) * (17 + sp * 3); for (let k = 0; k < 4; k++) { const q = h * (1 - k * .26); if (q > 1) g.r(bx + i, by - q, 2, q, fc[k]); } }
    for (const p of T.oven) if (p.t < Game.BAKE) { const i = T.oven.indexOf(p) % 3, sprt = pizzaSprite(p.recipe, { rx: 19, ry: 7, th: 2, baked: p.t > .5 ? 1 : 0 }), k = Math.min(1, p.t / .25), sx = lerp(pz().x, o.mx, k) - 21 + (k >= 1 ? (i - 1) * 3 : 0), sy = lerp(pz().y, by - 4, k) - 9 - Math.sin(k * Math.PI) * 26 - (k >= 1 ? i * 2 : 0); if (k < 1) flyers.push([pizzaSprite(p.recipe, { rx: 30, ry: 13, th: 3, baked: 0 }), sx - 10, sy - 4]); else c.drawImage(sprt, Math.round(sx), Math.round(sy)); }
    if (Math.random() < .12) parts.push({ k: 'puff', x: o.x + 52, y: o.y - 8, vx: rnd(-3, 6), vy: -14, l: 1.4, c: '#d8d4e0', s: 3 });
    // medidor de punto justo
    const p = T.oven.find(q => q.t < Game.BAKE && !q.perfect && !q.early); if (p && T.oven.length < 7) { const w = 52, x = o.mx - 26, y = o.y + 12, [a, b] = Game.zone(), hit = p.t >= a && p.t <= b; g.r(x - 2, y - 2, w + 4, 9, INK).r(x, y, w, 5, '#5a4a6a').r(x + a / Game.BAKE * w, y, (b - a) / Game.BAKE * w, 5, hit ? '#fff3b0' : '#ffc43a').r(x + p.t / Game.BAKE * w - 1, y - 3, 3, 11, INK).r(x + p.t / Game.BAKE * w, y - 2, 1, 9, '#ffffff'); if (S().tot.perfect < 3 && p.t <= b) { const tx = Math.min(o.mx, W - 62); Font.text(c, hit ? L('¡AHORA!') : L('Esperá...'), tx, y - 26, hit ? '#ffe070' : '#ffffff', { align: .5, out: INK }); Font.text(c, matchMedia('(pointer: coarse)').matches ? L('Tocá el horno') : L('Clic al horno o E'), matchMedia('(pointer: coarse)').matches ? tx : W - 72, y - 14, hit ? '#ffe070' : '#ffffff', { align: .5, out: INK }); } }
  }
  const S = () => Game.S, T = Game.T;
  const boxC = mk(34, 20, g => { g.r(2, 5, 28, 12, '#e6d2b4').r(2, 5, 28, 4, '#fff8e8').r(2, 14, 28, 3, '#b98a5a').r(11, 7, 10, 7, '#d6342f').r(13, 8, 6, 5, '#ffc43a').p(15, 10, '#d6342f').p(17, 11, '#4c9a3f'); g.outline(); });

  // ---------- Clientes ----------
  function spawn() {
    const al = stage >= 5 && Math.random() < (stage - 4) * .28, def = pick(al ? ALIENS : CUST); if (cust.some(c => c.def === def)) return; cust.push({ def, x: -30, st: 'in', t: 0, al, hop: 0 });
  }
  const slot = i => cx - 92 - i * 27;
  function customers(dt) {
    const q = cust.filter(c => c.st !== 'out'); if (q.length < Math.min(4, Math.ceil((cx - 60) / 30)) && Math.random() < dt * 2.5) spawn();
    q.forEach((c, i) => { const tx = slot(i); c.i = i; if (c.x < tx - 1) { c.x = Math.min(tx, c.x + dt * 62); c.mv = 1; } else { c.mv = 0; if (!i && !c.talk) { c.talk = 1; c.say = pick(c.al ? SPACE_ORDERS : ORDERS); c.sayT = 3.2; } } });
    for (const c of cust) { c.t += dt; if (c.sayT > 0) c.sayT -= dt; if (c.hop > 0) c.hop -= dt; if (c.st === 'out' && c.hop <= 0) c.x -= dt * 80; }
    for (let i = cust.length; i--;) if (cust[i].st === 'out' && cust[i].x < -40) cust.splice(i, 1);
  }
  function drawCustomers(g, out) {
    for (const c of cust) if ((c.st === 'out') === out) { const f = c.hop > 0 ? 3 : c.mv || c.st === 'out' ? 1 + (Math.floor(c.t * 8) & 1) : 0, s = person(c.def, f), y = H - 56 + (out ? 5 : 0) - (c.hop > 0 ? Math.abs(Math.sin(c.hop * 11)) * 8 : 0); g.c.globalAlpha = .25; g.e(c.x + 1, H - 9 + (out ? 5 : 0), 11, 2, '#100010'); g.c.globalAlpha = 1; if (c.st === 'out' && c.hop <= 0) { g.img(flipP(s), c.x - 15, y); g.img(boxC, c.x - 27, y + 22); } else g.img(s, c.x - 15, y); }
  }
  const fl = new Map(), flipP = s => { let f = fl.get(s); if (!f) fl.set(s, f = flip(s)); return f; };
  function bubble(g, x, y, txt, max = 12, WW = W) {
    const words = txt.split(' '), lines = ['']; for (const w of words) { const l = lines[lines.length - 1]; if ((l + ' ' + w).trim().length > max) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); }
    const w = Math.max(...lines.map(l => l.length)) * 8 + 8, h = lines.length * 10 + 6, bx = Math.round(clamp(x - w / 2, 3, WW - w - 3)), by = Math.round(y - h - 7); g.r(bx - 1, by + 1, w + 2, h - 2, INK).r(bx + 1, by - 1, w - 2, h + 2, INK).r(bx, by, w, h, INK).r(bx + 1, by + 1, w - 2, h - 2, '#fffdf4').r(bx + 1, by + h - 3, w - 2, 2, '#e6dcc8'); g.poly([[x - 4, by + h - 1], [x + 4, by + h - 1], [x, by + h + 6]], INK).poly([[x - 2, by + h - 2], [x + 3, by + h - 2], [x, by + h + 3]], '#e6dcc8'); lines.forEach((l, i) => Font.text(g.c, l, bx + w / 2, by + 3 + i * 10, INK, { align: .5 }));
  }

  // ---------- Provoleta, el gato ----------
  const CATP = { o: '#f28a2a', d: '#b85a14', w: '#fff6e6', k: INK, p: '#ff9aa8', g: '#8cc84b' }, catC = [0, 1, 2].map(f => mk(30, 20, g => {
    if (f < 2) g.r(5, 8, 15, 7, CATP.o).r(5, 14, 15, 1, CATP.w).r(8, 8, 2, 4, CATP.d).r(12, 8, 2, 4, CATP.d).r(16, 8, 2, 4, CATP.d).r(6 + f, 15, 2, 3, CATP.o).r(10 - f, 15, 2, 3, CATP.d).r(15 + f, 15, 2, 3, CATP.o).r(18 - f, 15, 2, 3, CATP.d).l(5, 9, 2, 3 + f, CATP.o, 2);
    else g.e(13, 13, 7, 5, CATP.o).r(8, 10, 2, 5, CATP.d).r(12, 9, 2, 5, CATP.d).r(16, 14, 3, 4, CATP.w).l(6, 16, 2, 13, CATP.o, 2);
    const y = f === 2 ? 1 : 3; g.r(18, y + 2, 9, 7, CATP.o).r(18, y, 2, 3, CATP.o).r(25, y, 2, 3, CATP.o).p(18, y + 1, CATP.p).p(26, y + 1, CATP.p).r(22, y + 5, 5, 4, CATP.w).r(20, y + 4, 1, 2, CATP.k).r(25, y + 4, 1, 2, CATP.k).p(23, y + 6, CATP.p).r(21, y + 2, 1, 1, CATP.d).r(23, y + 2, 1, 1, CATP.d); g.outline();
  })); let cat = null, catT = 35;
  function catStep(g, dt) {
    if (!cat) { if ((catT -= dt) < 0 && S().tot.hand > 5) { const d = Math.random() < .5 ? 1 : -1; cat = { x: d > 0 ? -20 : W + 20, d, sit: rnd(W * .3, W * .7), st: 0, l: 3.5 }; } else return; }
    if (cat.st === 0 && (cat.x - cat.sit) * cat.d > 0) cat.st = 1; if (cat.st === 1) { if ((cat.l -= dt) < 0) cat.st = 2; } else cat.x += cat.d * dt * (cat.st === 3 ? 70 : 24);
    if (cat.x < -30 || cat.x > W + 30) { cat = null; catT = rnd(60, 130); return; } const f = cat.st === 1 ? 2 : Math.floor(t * 7) & 1, s = catC[f]; g.img(cat.d < 0 ? flipP(s) : s, cat.x - 15, cy + 23);
  }

  // ---------- Efectos ----------
  const maxP = () => S().set.parts ? 260 : 40;
  function burst(n, f) { for (let i = 0; i < n && parts.length < maxP(); i++) parts.push(f(i)); }
  function float(txt, x, y, c = '#ffffff', big) { if (big) for (let i = floats.length; i--;) if (floats[i].big === big) floats.splice(i, 1); if (floats.length > 16) floats.shift(); floats.push({ txt, x: clamp(x, txt.length * 4 + 3, W - txt.length * 4 - 3), y, c, t: 0, big }); }
  const COINF = [4, 3, 1, 3];
  function updParts(dt) { for (let i = parts.length; i--;) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; if (p.fl && p.y > p.fl) { p.y = p.fl; p.vy *= -.45; p.vx *= .6; } } }
  function drawParts(g) {
    for (const p of parts) {
      if (p.k === 'coin') { const w = COINF[Math.floor(t * 12 + p.x) & 3]; g.e(p.x, p.y, w, 4, INK).e(p.x, p.y, Math.max(0, w - 1), 3, '#ffc928').r(p.x - (w > 2 ? 1 : 0), p.y - 2, 1, 4, '#fff3b0'); }
      else if (p.k === 'heart') g.spr([' r r ', 'rRrrr', 'rrrrr', ' rrr ', '  r  '], { r: '#ff4a6a', R: '#ffffff' }, p.x, p.y);
      else if (p.k === 'star') { const s = p.l > .25 ? 2 : 1; g.r(p.x - s, p.y, s * 2 + 1, 1, p.c).r(p.x, p.y - s, 1, s * 2 + 1, p.c).p(p.x, p.y, '#ffffff'); }
      else if (p.k === 'puff') { g.c.globalAlpha = Math.min(.75, p.l); g.e(p.x, p.y, p.s + (p.l < .5 ? 1 : 0), p.s, p.c); g.c.globalAlpha = 1; }
      else g.r(p.x, p.y, p.s || 2, p.s || 2, p.c);
    }
  }
  // Fuego de los bordes (modo picante)
  const FP = [['#5e1026', '#9c1c10', '#d6342f', '#f0501a', '#ff8a1f', '#ffc43a', '#fff3b0'], ['#5e1026', '#9c1c10', '#d6342f', '#f0501a', '#ff8a1f', '#ffc43a', '#fff3b0'], ['#3a0a10', '#8a0a14', '#d0101a', '#ff2f2f', '#ff6a2a', '#ffb02a', '#fff3b0'], ['#3a0630', '#8a0a50', '#d0126a', '#ff2f7a', '#ff6aa0', '#ffc0a0', '#ffffff'], ['#1a0640', '#4a0a9a', '#8a1ae0', '#c04aff', '#ff7ae8', '#ffc0f0', '#ffffff'], ['#04204a', '#0a4a9a', '#1a8ae0', '#4fd8ff', '#8af0ff', '#d0ffff', '#ffffff'], ['#ff2f2f', '#ff8a1f', '#ffe070', '#8cff4a', '#4fd8ff', '#c04aff', '#ffffff']];
  function flames(c, dt) {
    const w = Math.ceil(W / 2), h = 34, lv = T.spicy ? T.spicy.lv : 0; if (!fire || fireW !== w) { fire = { b: new Uint8Array(w * h), cv: mk(w, h) }; fire.id = fire.cv.getContext('2d').createImageData(w, h); fireW = w; }
    const b = fire.b, src = lv ? 36 : 0; for (let x = 0; x < w; x++) b[(h - 1) * w + x] = src ? 26 + Math.random() * 11 : Math.max(0, b[(h - 1) * w + x] - 3); let any = src;
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) { const r = Math.random() * 3 | 0, v = b[(y + 1) * w + x], e = Math.abs(x / w - .5) * 2, k = Math.random() * (7.6 - lv * .3 - e * e * e * (3.4 + lv * .15)) | 0; const n = v > k ? v - k : 0; b[y * w + clamp(x - r + 1, 0, w - 1)] = n; any |= n; }
    if (!any) { return; } const pal = FP[clamp(lv - 1, 0, 6)].map(hex), d = fire.id.data; for (let i = 0; i < b.length; i++) { const v = b[i], q = pal[Math.min(6, v / 5.3 | 0)], j = i * 4; d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = v > 4 ? 235 : 0; }
    fire.cv.getContext('2d').putImageData(fire.id, 0, 0); c.drawImage(fire.cv, 0, H - h * 2 + 8, w * 2, h * 2);
  }
  // Pizza dorada
  const wing = mk(20, 16, g => { g.poly([[19, 13], [2, 2], [0, 6], [4, 9], [3, 11], [9, 13], [8, 15]], '#ffffff').l(4, 5, 16, 12, '#d8d4e4').l(5, 10, 16, 13, '#d8d4e4').outline('#b8640f'); });
  const gpos = () => { const q = T.golden.t / 13, s = T.golden.seed; return { x: s > .5 ? lerp(-24, W + 24, q) : lerp(W + 24, -24, q), y: 46 + s * 30 + Math.sin(T.golden.t * 1.7) * 18 }; };
  function golden(g) {
    if (!T.golden) return; const p = gpos(), c = g.c, f = Math.sin(t * 14) * 6; c.globalAlpha = .25; g.e(p.x, p.y, 27 + Math.sin(t * 5) * 2, 21, '#ffe070'); c.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = i * .785 + t; g.r(p.x + Math.cos(a) * 28, p.y + Math.sin(a) * 22, 2, 2, '#fff3b0'); }
    c.drawImage(wing, Math.round(p.x - 33), Math.round(p.y - 11 + f)); c.drawImage(flipP(wing), Math.round(p.x + 13), Math.round(p.y - 11 + f)); const s = pizzaSprite('oro', { rx: 17, ry: 13, th: 3 }); c.drawImage(s, Math.round(p.x - 19), Math.round(p.y - 15)); if (Math.random() < .35) burst(1, () => ({ k: 'star', x: p.x + rnd(-16, 16), y: p.y + rnd(-6, 14), vx: 0, vy: 14, l: .7, c: '#ffe070' }));
  }
  const sliceC = mk(22, 24, g => { g.poly([[1, 5], [20, 5], [11, 22]], '#ffc43a').r(0, 2, 21, 4, '#e6ab58').r(0, 2, 21, 1, '#f8d48c').r(7, 8, 4, 3, '#d6342f').r(12, 12, 3, 3, '#d6342f').p(5, 9, '#4c9a3f').r(9, 6, 5, 1, '#ffe98a').r(10, 20, 2, 3, '#ffe070').outline(); });
  const pinaF = [0, 1].map(f => mk(24, 34, g => { const y = 12; for (const [a, b] of [[7, 0], [12, -1], [17, 0], [4, 4], [20, 4]]) g.poly([[10, 13], [a, b], [14, 13]], a & 1 ? '#4c9a3f' : '#27683c'); g.e(12, y + 9, 8, 10, '#e8941f').e(13, y + 8, 6, 8, '#ffc43a'); for (let i = -2; i < 4; i++) g.l(4, y + 6 + i * 5, 12, y + 1 + i * 5 + 8, '#c9780f').l(20, y + 6 + i * 5, 12, y + 1 + i * 5 + 8, '#c9780f'); g.r(6, y + 5, 5, 5, '#fff').r(14, y + 5, 5, 5, '#fff').r(9, y + 7, 2, 2, INK).r(14, y + 7, 2, 2, INK).l(5, y + 3, 10, y + 5, INK, 2).l(19, y + 3, 14, y + 5, INK, 2).r(9, y + 13, 7, 2, '#7a1a28').r(10, y + 13, 1, 1, '#fff').r(13, y + 13, 1, 1, '#fff'); g.r(8 + f * 2, y + 18, 3, 3, '#7a3f28').r(14 - f * 2, y + 18, 3, 3, '#7a3f28'); g.outline(); }));
  function raid(g, dt) {
    if (T.event && T.event.type === 'raid') { if (pinas.length < 5 && Math.random() < dt * 3) { const d = Math.random() < .5 ? 1 : -1; pinas.push({ x: d > 0 ? -14 : W + 14, d, sp: rnd(38, 74), y: pick([cy + 46, H - 6, cy + 30]), t: rnd(9) }); Sound.sfx('pineapple'); } }
    else if (pinas.length && !T.event) for (const p of pinas) p.sp = 220;
    for (let i = pinas.length; i--;) { const p = pinas[i]; p.t += dt; p.x += p.d * p.sp * dt; if (p.x < -20 || p.x > W + 20) { pinas.splice(i, 1); continue; } g.img(p.d < 0 ? flipP(pinaF[Math.floor(p.t * 9) & 1]) : pinaF[Math.floor(p.t * 9) & 1], p.x - 12, p.y - 33 - Math.abs(Math.sin(p.t * 9)) * 6); }
  }
  function rain(g, dt) {
    if (T.rain > 0 && Math.random() < dt * 5) slices.push({ x: rnd(14, W - 14), y: -20, v: rnd(48, 88), r: rnd(9) });
    for (let i = slices.length; i--;) { const s = slices[i]; s.y += s.v * dt; if (s.y > H + 20) { slices.splice(i, 1); continue; } g.img(sliceC, s.x - 11 + Math.sin(s.y * .05 + s.r) * 5, s.y - 12); }
  }

  // ---------- Cuadro ----------
  function draw(ctx, dt) {
    t += dt; act.t += dt; if (stage !== Game.D.stage) setStage(Game.D.stage); if (!bgC) build(); const g = new Pen(ctx), LEN = { knead: .16, sauce: .26, cheese: .26, top: .26, send: .24, cheer: .7 };
    if (act.k !== 'idle' && act.t > (LEN[act.k] || .2)) { const n = act.q && act.q.shift(); act = n ? { k: n, t: 0, q: act.q } : { k: 'idle', t: 0 }; }
    if (squash > 0) squash -= dt; if (pop > 0) pop -= dt; if (happy > 0) happy -= dt; if (tickle > 0) tickle -= dt; blink -= dt; if (blink < 0) blink = rnd(2, 5); if (shake > 0) shake = Math.max(0, shake - dt * 14); if (T.spicy && T.spicy.lv >= 3) shake = Math.max(shake, (T.spicy.lv - 2) * .4);
    flyers.length = 0; customers(dt); updParts(dt); ctx.save(); if (S().set.shake && shake > .3) ctx.translate(Math.round(rnd(-shake, shake)), Math.round(rnd(-shake, shake)));
    if (!evo && form !== Game.form()) form = Game.form(); ctx.drawImage(bgC, 0, 0); behind(g); ovenDraw(g); if (!evo) nono(g); ctx.drawImage(frontC, 0, cy - 8);
    // cajas deslizándose
    for (const p of T.oven) if (p.t >= Game.BAKE) { const k = (p.t - Game.BAKE) / Game.SLIDE, e = k * k * (3 - 2 * k), x = lerp(cx + 105, cx - 72, e), y = cy + 12 + e * 16; if (k < .16) g.img(pizzaSprite(p.recipe, { rx: 19, ry: 8, th: 2 }), x - 21, y - 12); else g.img(boxC, x - 17, y - 12); if (p.perfect && Math.random() < .5) burst(1, () => ({ k: 'star', x: x + rnd(-14, 14), y: y - 8, vx: 0, vy: -16, l: .5, c: '#ffe070' })); }
    Decor.front(g, { W, cx, cy, t }); dough(g); if (!evo) arms(g); for (const f of flyers) g.img(...f);
    if (evo) evolving(g, dt);
    catStep(g, dt); drawCustomers(g, false); drawCustomers(g, true);
    if (T.event && T.event.type === 'critic') { const w = person(CRITIC, 0); g.img(w, Math.min(cx + 66, W - 34), H - 66 + Math.sin(t * 3)); }
    rain(g, dt); raid(g, dt); drawParts(g); golden(g); flames(ctx, dt);
    const f0 = cust.find(c => c.sayT > 0 && c.st !== 'out') || cust.find(c => c.sayT > 0); if (f0 && !pinas.length) bubble(g, f0.x, H - 56, f0.say);
    if (lineT > 0) { lineT -= dt; bubble(g, cx - 66, cy - 40, line, 15); }
    else if ((chatT -= dt) < 0) { chatT = rnd(45, 90); if (!T.event && S().tot.hand > 12) say(pick(CHAT[(b => b >= 10 ? 3 : b >= 5 ? 2 : b >= 2 ? 1 : 0)(Nono.base(form))]), 3.6); }
    for (let i = floats.length; i--;) { const f = floats[i]; f.t += dt; if (f.t > 1.15) { floats.splice(i, 1); continue; } const y = f.y - 26 * (1 - Math.pow(1 - f.t / 1.15, 2)); if (f.t < .95 || Math.floor(f.t * 30) & 1) Font.text(ctx, f.txt, f.x, y, f.c, { align: .5, out: INK }); }
    if (S().tot.hand < 1 && !T.oven.length) { const b = Math.floor(t * 4) & 1, p = pz(); Font.text(ctx, S().prog < 1 ? (matchMedia('(pointer: coarse)').matches ? L('¡TOCÁ ACÁ!') : L('¡HACÉ CLIC!')) : S().prog < 3 ? L('¡AMASÁ!') : S().prog < 4 ? L('¡SALSA!') : S().prog < 5 ? L('¡QUESO!') : L('¡DALE!'), p.x, p.y + 27 + b, '#ffffff', { align: .5, out: INK }); g.poly([[p.x - 5, p.y - 24 + b * 2], [p.x + 5, p.y - 24 + b * 2], [p.x, p.y - 17 + b * 2]], '#ffffff'); }
    ctx.restore();
  }

  // ---------- Clics ----------
  function hit(x, y) {
    if (T.golden) { const p = gpos(); if (Math.abs(p.x - x) < 28 && Math.abs(p.y - y) < 24) return 'golden'; }
    for (const p of pinas) if (Math.abs(p.x - x) < 15 && y > p.y - 42 && y < p.y + 4) return p;
    for (const s of slices) if (Math.abs(s.x - x) < 17 && Math.abs(s.y - y) < 17) return s;
    const o = oven(); if (x > o.x && x < o.x + o.w && y > o.y - 4 && y < cy + 2 && T.oven.some(p => p.t < Game.BAKE)) return 'oven';
    if (Math.abs(x - cx) < 18 && y > cy - 82 && y < cy - 30) return 'nono'; return 'pizza';
  }
  function click(x, y) {
    if (cat && Math.abs(cat.x - x) < 17 && y > cy + 20 && y < cy + 46) { const m = Game.petCat(); Sound.sfx('miau'); cat.st = 3; float('+' + money(m), cat.x, cy + 14, '#ffe070'); burst(8, () => ({ k: 'heart', x: cat.x + rnd(-10, 10), y: cy + 26, vx: rnd(-20, 20), vy: rnd(-46, -20), l: 1 })); return; }
    const h = hit(x, y);
    if (h === 'golden') { const p = gpos(); burst(26, i => ({ k: 'star', x: p.x, y: p.y, vx: Math.cos(i) * rnd(30, 110), vy: Math.sin(i) * rnd(30, 110), l: rnd(.4, 1), c: '#ffe070' })); Game.clickGolden(); return; }
    if (h === 'oven') { Game.ovenClick(); return; }
    if (h && h.sp) { pinas.splice(pinas.indexOf(h), 1); const m = Game.smash(); Sound.sfx('smash'); shake = 2.5; burst(16, () => ({ x: h.x, y: h.y - 16, vx: rnd(-90, 90), vy: rnd(-120, 10), g: 300, l: rnd(.4, .8), c: pick(['#ffc43a', '#ffe070', '#4c9a3f']), s: irnd(2, 3) })); if (m) float('+' + money(m), h.x, h.y - 36, '#ffe070'); return; }
    if (h && h.v) { slices.splice(slices.indexOf(h), 1); const m = Game.catchSlice(); Sound.sfx('coin', { pitch: 1.3 }); float('+' + money(m), h.x, h.y - 10, '#ffe070'); burst(6, i => ({ k: 'star', x: h.x, y: h.y, vx: rnd(-50, 50), vy: rnd(-50, 50), l: .5, c: '#ffffff' })); return; }
    if (h === 'nono') { S().tot.nono++; tickle = .35; Sound.sfx('click', { pitch: 1.6 }); if (S().tot.nono % 5 === 0) float(pick([L('¡Eh, el bigote!'), L('¡Jaja, pará!'), L('¡A laburar!'), L('¡Mamma mía!')]), cx, cy - 92, '#ffffff'); }
    Game.click();
  }

  // ---------- Reacciones a la lógica ----------
  const ACTS = ['knead', 'knead', 'knead', 'sauce', 'cheese', 'top'];
  Game.on('step', e => {
    if (!on) return; const p = pz(), list = ACTS.slice(e.from, e.to); if (e.auto && act.k !== 'idle' && Math.random() < .7) return;
    act = { k: list[0], t: 0, q: list.slice(1, 3).filter((k, i) => k !== list[i]) }; kneadSide *= -1; squash = .18;
    for (const k of new Set(list)) {
      if (k === 'knead') { const fb = Nono.base(form); if (fb >= 3 && fb < 6 && !e.auto) { shake = Math.max(shake, 1.6 + (fb - 3) * .5); burst(5, () => ({ x: p.x + rnd(-34, 34), y: p.y + 6, vx: rnd(-90, 90), vy: rnd(-90, -30), g: 300, l: rnd(.3, .5), c: '#fbf0d2', s: 2 })); } Sound.sfx('knead', { vol: e.auto ? .3 : 1 }); burst(7, () => ({ k: 'puff', x: p.x + rnd(-28, 28), y: p.y + rnd(-6, 8), vx: rnd(-30, 30), vy: rnd(-32, -8), l: rnd(.25, .5), c: '#fffdf4', s: irnd(1, 3) })); }
      if (k === 'sauce') { Sound.sfx('splat', { vol: e.auto ? .3 : 1 }); burst(12, () => ({ x: p.x + rnd(-22, 22), y: p.y - 6, vx: rnd(-50, 50), vy: rnd(-70, -20), g: 260, l: .4, c: pick(['#d6342f', '#f2643c']) })); }
      if (k === 'cheese') { Sound.sfx('cheese', { vol: e.auto ? .3 : 1 }); burst(20, () => ({ x: p.x + rnd(-30, 30), y: p.y - 28 + rnd(-6, 6), vx: rnd(-6, 6), vy: rnd(30, 70), g: 120, l: rnd(.18, .32), c: pick(['#ffe070', '#fff3b0', '#ffc43a']) })); }
      if (k === 'top') { Sound.sfx('topping', { vol: e.auto ? .3 : 1 }); burst(9, () => ({ x: p.x + rnd(-24, 24), y: p.y - 28, vx: 0, vy: 50, g: 200, l: .24, c: pick(['#4c9a3f', '#d6342f', '#86b534']), s: 3 })); }
    }
  });
  Game.on('evolve', e => { if (!on) return; evo = { t: 0, from: e.from, to: e.to, dur: e.first ? 2.6 : .9 }; form = e.from; Sound.sfx(e.first ? 'evolve' : 'milestone'); });
  Game.on('toOven', () => { if (!on) return; pop = .25; if (act.k === 'idle' || act.t > .12) act = { k: 'send', t: 0 }; else (act.q = act.q || []).push('send'); Sound.sfx('oven', { vol: .5 }); });
  Game.on('ready', () => { if (on) Sound.sfx('ding', { vol: .45 }); });
  Game.on('perfect', e => { if (!on) return; const o = oven(); Sound.sfx('perfect', { pitch: 1 + Math.min(e.streak, 12) * .05 }); float(e.streak > 1 ? L('¡A PUNTO x') + e.streak + '!' : L('¡A PUNTO!'), o.mx - 10, o.y + 2, '#ffe070', 'horno'); burst(18, i => ({ k: 'star', x: o.mx, y: cy - 16, vx: Math.cos(i * .7) * rnd(30, 90), vy: Math.sin(i * .7) * rnd(20, 80) - 20, l: rnd(.3, .8), c: '#ffe070' })); });
  Game.on('early', soon => { if (on) { const o = oven(); float(soon ? L('muy pronto') : L('se pasó'), o.mx - 6, o.y + 2, '#d8d4e0', 'horno'); } });
  Game.on('sold', e => {
    if (!on) return; const now = t, x = cx - 78, y = H - 48; Sound.sfx('coin', { vol: e.silent ? .4 : .9, pitch: e.p.perfect ? 1.25 : 1 }); happy = .5;
    if (now - lastSold > .12) { float('+' + money(e.money), x - 8 + rnd(-10, 10), H - 104 + rnd(-6, 6), e.p.perfect ? '#ffe070' : '#ffffff'); burst(e.p.perfect ? 9 : 5, () => ({ k: 'coin', x: x + rnd(-6, 6), y, vx: rnd(-55, 45), vy: rnd(-130, -70), g: 330, l: rnd(.7, 1.1), fl: H - 8 })); }
    const c = cust.find(q => q.st !== 'out' && !q.mv); if (c && now - lastSold > .45) { lastSold = now; c.st = 'out'; c.hop = .55; c.say = pick(THANKS); c.sayT = 1.2; burst(3, () => ({ k: 'heart', x: c.x + rnd(-8, 8), y: H - 58, vx: rnd(-14, 14), vy: rnd(-40, -20), l: .9 })); } else if (now - lastSold > .12) lastSold = now - .3;
  });
  Game.on('spicyOn', lv => { shake = 5; act = { k: 'cheer', t: 0 }; burst(50, () => ({ x: rnd(0, W), y: H, vx: rnd(-20, 20), vy: rnd(-190, -70), l: rnd(.5, 1.2), c: pick(['#ffc43a', '#f0501a', '#fff3b0']), s: irnd(1, 3) })); });
  Game.on('spicyLevel', () => { shake = 6; burst(40, () => ({ x: rnd(0, W), y: H, vx: rnd(-20, 20), vy: rnd(-220, -90), l: rnd(.5, 1.2), c: pick(['#ffc43a', '#ff2f7a', '#ffffff']), s: irnd(1, 3) })); });
  Game.on('stage', () => { shake = 6; act = { k: 'cheer', t: 0 }; }); Game.on('ach', () => { if (act.k === 'idle') act = { k: 'cheer', t: 0 }; });
  let lastFloor = ''; Game.on('dirty', () => { const f = S().dec.piso; if (f !== lastFloor) { lastFloor = f; bgC = null; } });
  let on = true; const api = { resize, draw, click, hit, float, burst, get W() { return W; }, get H() { return H; }, bubble, set on(v) { on = v; }, get cy() { return cy; }, goldenAt: (x, y) => { if (!T.golden) return false; const p = gpos(); return Math.abs(p.x - x) < 28 && Math.abs(p.y - y) < 24; }, golden(g, dt) { t += dt; golden(g); updParts(dt); drawParts(g); }, say, reset() { evo = null; cat = null; lineT = 0; cust.length = parts.length = floats.length = slices.length = pinas.length = 0; bgC = null; } };
  return api;
})();
