// Decoración del local: cartel con el nombre, luces, pared, mesada y piso.
const Decor = (() => {
  const S = () => Game.S.dec, memo = {}, spr = (k, w, h, f) => memo[k] || (memo[k] = mk(w, h, f));
  const name = () => S().name || L('PIZZA');

  // ---------- Cartel ----------
  function sign(g, cx, y, t, st = S().cartel, txt = name()) {
    const w = txt.length * 8 + 20, x = Math.round(cx - w / 2), c = g.c, T = (col, out) => Font.text(c, txt, cx, y + 4, col, { align: .5, out });
    if (st === 'c_pizarra') { g.r(x, y, w, 17, INK).r(x + 1, y + 1, w - 2, 15, '#a8623a').r(x + 1, y + 1, w - 2, 1, '#efbf78').r(x + 3, y + 3, w - 6, 11, '#24443a').r(x + 5, y + 13, 9, 1, '#4a7a6a'); T('#f4fff0'); }
    else if (st === 'c_neon') { const on = Math.sin(t * 9) > -.96, a = on ? '#ff5ad0' : '#6a2c82'; c.globalAlpha = on ? .3 : .1; g.r(x - 4, y - 3, w + 8, 23, a); c.globalAlpha = 1; g.r(x, y, w, 17, '#150a26').r(x + 1, y + 1, w - 2, 1, on ? '#4fd8ff' : '#24468c').r(x + 1, y + 15, w - 2, 1, on ? '#4fd8ff' : '#24468c').r(x + 1, y + 1, 1, 15, on ? '#4fd8ff' : '#24468c').r(x + w - 2, y + 1, 1, 15, on ? '#4fd8ff' : '#24468c'); T(on ? '#ffc0ee' : a, on ? '#b02a88' : null); }
    else if (st === 'c_oro') { g.r(x - 2, y - 2, w + 4, 21, INK).r(x - 1, y - 1, w + 2, 19, '#d08a12').r(x - 1, y - 1, w + 2, 2, '#fffbd6').r(x + 2, y + 2, w - 4, 13, '#7a1a34'); for (const q of [x + 1, x + w - 3]) g.r(q, y + 7, 2, 2, '#fff3b0'); T('#ffe070'); const q = (t * 40) % (w + 90); if (q < w - 4) g.l(x + q, y + 16, x + q + 5, y, '#ffffff'); }
    else if (st === 'c_holo') { const f = Math.sin(t * 2) * 2; c.globalAlpha = .28; g.poly([[cx - 6, y + 30], [cx + 6, y + 30], [x + w + 6, y + f], [x - 6, y + f]], '#4fd8ff'); c.globalAlpha = .85; Font.text(c, txt, cx + 1, y + 4 + f, '#ff5ad0', { align: .5 }); Font.text(c, txt, cx, y + 4 + f, '#c0ffff', { align: .5 }); c.globalAlpha = .35; for (let i = 0; i < 6; i++) g.r(x, y + f + ((i * 3 + t * 9) % 18), w, 1, '#4fd8ff'); c.globalAlpha = 1; }
    else { g.r(x, y, w, 17, INK).r(x + 1, y + 1, w - 2, 15, '#27683c').r(x + 1, y + 1, w - 2, 1, '#8cc84b').r(x + 1, y + 15, w - 2, 1, '#173f33'); T('#fff0cc'); }
  }

  // ---------- Luces ----------
  const LUZ = {
    l_guirnalda(g, W, t) { const C = ['#ff5a44', '#ffe070', '#8cff4a', '#4fd8ff', '#ff5ad0']; for (let x = 0; x < W; x += 54) for (let i = 0; i < 9; i++) { const q = i / 9, X = x + q * 54, Y = 2 + Math.sin(q * Math.PI) * 13, on = (i + (x / 54 | 0) + (t * 2 | 0)) % 3; g.l(X, Y, X + 6, 2 + Math.sin((q + .11) * Math.PI) * 13, '#2b2438'); if (on) { g.c.globalAlpha = .25; g.e(X, Y + 3, 4, 4, C[i % 5]); g.c.globalAlpha = 1; } g.r(X - 1, Y + 1, 3, 4, on ? C[i % 5] : mix(C[i % 5], '#200018', .55)).p(X - 1, Y + 2, on ? '#ffffff' : '#5a4a6a'); } },
    l_farol(g, W, t) { const C = [['#d6342f', '#ff8a6a', '#7a1020'], ['#ffc43a', '#fff3b0', '#b8640f'], ['#4c9a3f', '#a4d65a', '#173f33']]; for (let x = 22, i = 0; x < W; x += 46, i++) { const [a, b, d] = C[i % 3], s = Math.sin(t * 1.1 + i) * 2, y = 19 + (i & 1) * 7; g.l(x, 0, x + s, y - 9, '#2b2438'); g.c.globalAlpha = .2; g.e(x + s, y, 15, 13, '#ffe9a0'); g.c.globalAlpha = 1; g.e(x + s, y, 9, 8, INK).e(x + s, y, 8, 7, a).e(x + s - 2, y - 1, 4, 5, b).r(x + s - 4, y - 9, 9, 2, d).r(x + s - 4, y + 7, 9, 2, d).r(x + s, y + 9, 1, 5, '#ffc43a'); for (const q of [-5, 5]) g.r(x + s + q, y - 4, 1, 9, d); } },
    l_banderin(g, W, t) { const C = ['#74c0ee', '#ffffff', '#74c0ee', '#ffc43a']; for (const [y0, o] of [[1, 0], [13, 20]]) for (let x = -o, i = 0; x < W; x += 12, i++) { const y = y0 + Math.abs(Math.sin((x + o) / 62 * Math.PI)) * 8, w = Math.sin(t * 3 + i * .8); g.r(x, y, 12, 1, INK).poly([[x + 1, y + 1], [x + 11, y + 1], [x + 6 + w, y + 11]], C[i % 4]).r(x + 1, y + 1, 10, 1, mix(C[i % 4], '#200030', .25)); } },
    l_disco(g, W, t, cx) { const x = cx + 2, y = 24, c = g.c; for (let i = 0; i < 7; i++) { const a = t * .7 + i * .9, X = x + Math.cos(a) * 190; c.globalAlpha = .13; g.poly([[x, y], [X - 16, 190], [X + 16, 190]], ['#ff5ad0', '#4fd8ff', '#ffe070', '#8cff4a'][i % 4]); } c.globalAlpha = 1; g.r(x, 0, 1, 12, INK).e(x, y, 13, 13, INK).e(x, y, 12, 12, '#7384a6'); for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) if (i * i + j * j < 11) { const k = (i * 3 + j * 5 + (t * 6 | 0) + 90) % 7; g.r(x + i * 3 - 1, y + j * 3 - 1, 2, 2, ['#ffffff', '#a9bccf', '#4fd8ff', '#a9bccf', '#ff9cc0', '#e4f0f4', '#454f74'][k]); } },
    l_lampara(g, W, t) { for (let x = 26, i = 0; x < W; x += 58, i++) { const y = 17 + Math.sin(t * 1.4 + i * 1.3) * 6, X = x + Math.sin(t * .6 + i) * 8, col = ['#ff7ae8', '#8ae8ff', '#c0a8ff'][i % 3], p = Math.sin(t * 2.8 + i) * 2; g.c.globalAlpha = .2; g.e(X, y, 17, 14, col); g.c.globalAlpha = .9; for (let q = -2; q < 3; q++) for (let k = 0; k < 8; k++) g.r(X + q * 4 + Math.sin(t * 3 + k * .6 + q + i) * 2, y + 4 + k * 2, 1, 2, k & 1 ? col : '#ffffff'); g.e(X, y, 10 + p / 2, 7, col).r(X - 11, y + 2, 23, 5, '#00000000').e(X - 3, y - 2, 4, 3, '#ffffff'); g.c.globalAlpha = 1; } },
  };

  // ---------- Pared (34x32) ----------
  const PARED = {
    w_nona: g => { g.r(2, 1, 26, 30, '#d08a12').r(2, 1, 26, 1, '#fff3b0').r(4, 3, 22, 26, '#cdb48a').r(4, 3, 22, 26, '#e6d2a8').e(15, 12, 7, 8, '#8a8a92').e(15, 6, 4, 3, '#c8c4cc').r(10, 9, 11, 11, '#d8a888').r(9, 11, 5, 4, INK).r(16, 11, 5, 4, INK).r(10, 12, 3, 2, '#e4f0f4').r(17, 12, 3, 2, '#e4f0f4').r(14, 12, 2, 1, INK).r(13, 18, 5, 1, '#8a3a3a').r(8, 21, 15, 8, '#5a4a6a').r(12, 21, 7, 2, '#ffffff').r(3, 29, 24, 1, '#7a4a08'); g.outline(); },
    w_diez: g => { g.r(1, 1, 32, 30, '#a8623a').r(1, 1, 32, 1, '#efbf78').r(3, 3, 28, 26, '#fffbe8').poly([[10, 6], [14, 6], [17, 9], [20, 6], [24, 6], [30, 12], [26, 16], [25, 15], [25, 27], [9, 27], [9, 15], [8, 16], [4, 12]], '#74c0ee').r(13, 9, 3, 18, '#ffffff').r(19, 9, 3, 18, '#ffffff').r(13, 14, 2, 8, INK).r(17, 14, 5, 8, INK).r(19, 16, 1, 4, '#ffffff'); g.outline(); },
    w_cucu: (g, t) => { g.img(pizzaSprite('fugazzeta', { rx: 14, ry: 13, th: 1 }), 1, 1); g.e(17, 15, 2, 2, INK); const a = t * .5, b = t * 6; g.l(17, 15, 17 + Math.cos(a) * 6, 15 + Math.sin(a) * 6, INK, 2).l(17, 15, 17 + Math.cos(b) * 10, 15 + Math.sin(b) * 10, '#d6342f'); for (let i = 0; i < 4; i++) g.r(16 + Math.cos(i * 1.571) * 11, 14 + Math.sin(i * 1.571) * 10, 2, 2, INK); },
    w_anana: g => { g.e(17, 17, 15, 14, '#7a3f28').e(17, 16, 13, 12, '#a8623a').e(17, 18, 8, 9, '#e8941f').e(18, 17, 6, 7, '#ffc43a').l(11, 14, 23, 24, '#c9780f').l(23, 13, 12, 24, '#c9780f').poly([[15, 11], [8, 3], [14, 6], [17, 0], [20, 6], [26, 3], [19, 11]], '#4c9a3f'); for (const x of [13, 20]) g.l(x, 15, x + 3, 18, INK).l(x + 3, 15, x, 18, INK); g.r(15, 22, 6, 1, '#7a1a28'); g.outline(); },
    w_veloz: g => { g.c.translate(17, 16); g.c.rotate(.12); g.c.translate(-17, -16); g.r(2, 7, 30, 18, '#24468c').r(2, 7, 30, 2, '#6fb7ec').r(2, 23, 30, 2, '#17224f').poly([[19, 8], [11, 17], [16, 17], [13, 24], [23, 14], [18, 14]], '#ffe070').r(24, 18, 6, 1, '#ffffff').r(25, 20, 5, 1, '#ffffff').l(4, 9, 10, 15, '#17224f').l(10, 15, 7, 20, '#17224f'); g.c.setTransform(1, 0, 0, 1, 0, 0); g.outline(); },
  };
  // ---------- Mesada (30x38, apoya abajo) ----------
  const MESA = {
    m_mate: g => { g.r(16, 10, 10, 26, '#3a7ccb').r(16, 10, 3, 26, '#6fb7ec').r(23, 10, 3, 26, '#24468c').r(17, 5, 8, 6, '#a9bccf').r(18, 3, 4, 3, '#454f74').r(16, 20, 10, 3, '#ffffff').e(8, 30, 6, 6, '#7a3f28').e(7, 29, 3, 3, '#a8623a').r(3, 24, 11, 2, '#a9bccf').r(4, 22, 9, 2, '#4c9a3f').l(9, 23, 14, 15, '#e4f0f4', 2); g.outline(); },
    m_planta: g => { g.poly([[7, 24], [23, 24], [21, 36], [9, 36]], '#c4572a').r(6, 22, 18, 4, '#e8804a').r(6, 22, 18, 1, '#ffb080'); const r = seeded(6); for (let i = 0; i < 26; i++) g.e(6 + r() * 18, 5 + r() * 16, 3, 2, ['#27683c', '#4c9a3f', '#8cc84b'][i % 3]); g.outline(); },
    m_radio: (g, t) => { g.r(2, 16, 26, 20, '#a8623a').r(2, 16, 26, 2, '#efbf78').r(2, 34, 26, 2, '#5a2e1a').e(10, 26, 6, 6, '#4a2320').e(10, 26, 4 + (Math.sin(t * 12) > 0), 4 + (Math.sin(t * 12) > 0), '#d9ae78').r(18, 20, 8, 4, '#ffe9a0').r(20 + (t | 0) % 4, 20, 1, 4, '#d6342f').e(20, 30, 1, 1, '#fff3b0').e(25, 30, 1, 1, '#fff3b0').l(24, 15, 28, 2, '#a9bccf'); g.outline(); },
    m_gato: (g, t) => { const a = Math.sin(t * 5) > 0 ? 0 : 4; g.e(14, 28, 9, 8, '#fff8e8').e(14, 15, 8, 7, '#fff8e8').poly([[6, 13], [6, 5], [12, 9]], '#fff8e8').poly([[22, 13], [22, 5], [16, 9]], '#fff8e8').r(7, 8, 2, 3, '#ff9aa8').r(19, 8, 2, 3, '#ff9aa8').r(10, 14, 3, 1, INK).r(16, 14, 3, 1, INK).r(13, 17, 3, 1, '#d6342f').r(8, 21, 13, 2, '#d6342f').e(14, 24, 2, 2, '#ffc928').e(14, 31, 5, 4, '#ffc928').r(13, 29, 2, 4, '#b8640f').limb(22, 24, 25, 12 + a, '#fff8e8', 2); g.outline(); },
    m_copa: (g, t) => { g.r(8, 31, 14, 5, '#27683c').r(8, 31, 14, 1, '#8cc84b').poly([[12, 31], [18, 31], [20, 16], [10, 16]], '#ffc928').l(13, 29, 11, 17, '#fff3b0').l(17, 29, 19, 17, '#b8640f'); g.img(pizzaSprite('oro', { rx: 8, ry: 7, th: 1 }), 5, 3); if (Math.sin(t * 3) > .6) g.r(20, 6, 1, 5, '#ffffff').r(18, 8, 5, 1, '#ffffff'); g.outline(); },
  };
  const live = { w_cucu: 1, m_radio: 1, m_gato: 1, m_copa: 1 };
  const piece = (k, T, w, h, t) => live[k] ? spr(k + Math.floor(t * 8) % 24, w, h, g => T[k](g, Math.floor(t * 8) % 24 / 8)) : spr(k, w, h, g => T[k](g, 0));

  // ---------- Piso: colores del damero ----------
  const PISO = { f_damero: ['#2b2438', '#f4f0e8', '#120a1c'], f_verde: ['#4c9a3f', '#6fb84e', '#173f33'], f_celeste: ['#74c0ee', '#ffffff', '#24468c'], f_rosa: ['#ff9cc0', '#ffd6e2', '#8a2a5a'], f_vip: ['#a8182c', '#c8283a', '#4a0614'] };
  const floor = () => PISO[S().piso];

  function behind(g, e) { // e: { W, cx, cy, t, stage }
    const d = S(); if (LUZ[d.luz]) LUZ[d.luz](g, e.W, e.t, e.cx); if (d.pared) g.img(piece(d.pared, PARED, 34, 32, e.t), e.cx - 82, e.cy - 92);
    if (e.stage === 0 || d.cartel || d.name) sign(g, e.cx, e.cy - 101, e.t);
  }
  function front(g, e) { const d = S(); if (d.mesa) { const x = Math.min(e.cx + 112, e.W - 32); g.c.globalAlpha = .25; g.e(x + 15, e.cy + 39, 14, 3, '#200818'); g.c.globalAlpha = 1; g.img(piece(d.mesa, MESA, 30, 38, e.t), x, e.cy + 2); } }

  // ---------- Íconos para la tienda ----------
  const icon = id => mk(44, 34, g => {
    const c = DEC[id].cat; if (c === 'pared') g.img(piece(id, PARED, 34, 32, 1), 5, 1); else if (c === 'mesa') g.img(piece(id, MESA, 30, 38, 1.1), 7, -3); else if (c === 'cartel') sign(g, 22, 9, 1, id, 'OK!');
    else if (c === 'piso') { const [a, b] = PISO[id]; for (let j = 0; j < 4; j++) for (let i = -1; i < 7; i++) g.poly([[i * 8 - j * 3 + 4, 6 + j * 6], [i * 8 - j * 3 + 12, 6 + j * 6], [i * 8 - j * 3 + 9, 12 + j * 6], [i * 8 - j * 3 + 1, 12 + j * 6]], i + j & 1 ? a : b); }
    else LUZ[id](g, 44, 1, 20);
  });
  return { behind, front, floor, icon, sign };
})();
