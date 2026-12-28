// El nono y sus evoluciones. Cada forma cambia cuerpo, cabeza y brazos.
const Nono = (() => {
  const METAL = ['#3a4468', '#a9bccf', '#e4f0f4'], GOLDM = ['#a8620c', '#ffc928', '#fff3b0'], HOLO = ['#1a5a8a', '#5ad0f0', '#e0ffff'], HOT = ['#b8301f', '#f2643c', '#ff9a6a'], AURA = ['#d08a3a', '#ffd89a', '#fff6d8'], VOID = ['#0c0630', '#241058', '#5a2ab0'];
  const robot = f => f >= 6 && f <= 9, PAIRS = [0, 0, 0, 0, 0, 0, 0, 1, 3, 3, 3, 3];
  const skin = (f, hot) => f === 11 ? VOID : hot && f < 6 ? HOT : f === 10 ? AURA : f === 9 ? HOLO : f === 7 || f === 8 ? GOLDM : f === 6 ? METAL : SKINS[0];
  const cache = {}; const memo = (k, fn) => cache[k] || (cache[k] = fn());

  // ---------- Cabeza (44x56, se dibuja con el cuello en y=46) ----------
  function head(k, st, f) {
    return memo('h' + k + st + '_' + f, () => {
      const hot = k === 'hot', S = skin(f, hot), x = 9, y = 26, rob = robot(f), hatW = f === 11 ? ['#5a2ab0', '#8a5af0', '#e0c0ff'] : rob ? [mix(S[0], '#ffffff', .25), S[1], S[2]] : ['#c9c4d6', '#f4f2fa', '#ffffff'], mus = f === 11 ? '#ffffff' : rob ? '#5a6488' : '#f4f2fa', musD = f === 11 ? '#c0a8ff' : rob ? '#3a4468' : '#c9c4d6';
      const c = mk(44, 56, g => {
        g.r(x + 2, y, 22, 18, S[1]).r(x + 1, y + 3, 24, 11, S[1]).r(x + 4, y + 18, 18, 2, S[1]).r(x + 1, y + 11, 4, 5, S[0]).r(x + 15, y + 2, 7, 4, S[2]).r(x - 1, y + 6, 3, 6, S[0]).r(x + 24, y + 6, 3, 6, S[1]).r(x, y + 7, 1, 3, S[2]);
        if (f >= 3 && f < 6) g.r(x + 1, y + 14, 24, 5, S[1]).r(x + 1, y + 16, 3, 3, S[0]); // mandíbula de gimnasio
        if (!rob) g.r(x, y + 1, 4, 7, musD).r(x + 22, y + 1, 4, 7, mus).r(x + 1, y + 8, 2, 2, musD).r(x + 23, y + 8, 2, 2, mus);
        else { g.r(x + 1, y + 1, 1, 16, S[0]).r(x + 13, y + 1, 1, 3, S[0]); for (const a of [2, 22]) g.r(x + a, y + 15, 2, 2, S[0]).p(x + a, y + 15, '#ffffff'); g.r(x - 3, y + 7, 4, 5, '#d6342f').r(x + 25, y + 7, 4, 5, '#d6342f').r(x - 3, y + 7, 4, 1, '#ff8a6a').r(x + 25, y + 7, 4, 1, '#ff8a6a'); }
        // ojos
        const w = k === 'happy';
        if (rob) { const e = hot ? '#ff4a2f' : f === 9 ? '#ffffff' : '#4fd8ff'; g.r(x + 4, y + 5, 18, 6, INK); if (w) g.r(x + 6, y + 7, 5, 1, e).r(x + 16, y + 7, 5, 1, e).p(x + 5, y + 8, e).p(x + 11, y + 8, e).p(x + 15, y + 8, e).p(x + 21, y + 8, e); else if (k === 'blink') g.r(x + 6, y + 8, 5, 1, e).r(x + 16, y + 8, 5, 1, e); else g.r(x + 6, y + 6, 5, 4, e).r(x + 16, y + 6, 5, 4, e).r(x + 7, y + 7, 1, 1, '#ffffff').r(x + 17, y + 7, 1, 1, '#ffffff'); }
        else if (f === 10) { g.r(x + 6, y + 8, 5, 1, INK).r(x + 16, y + 8, 5, 1, INK).p(x + 5, y + 7, INK).p(x + 11, y + 7, INK).p(x + 15, y + 7, INK).p(x + 21, y + 7, INK); }
        else if (f === 11) g.r(x + 6, y + 6 + (k === 'blink') * 2, 5, k === 'blink' ? 1 : 4, '#ffffff').r(x + 16, y + 6 + (k === 'blink') * 2, 5, k === 'blink' ? 1 : 4, '#ffffff').r(x + 5, y + 7, 7, 2, '#c0f0ff').r(x + 15, y + 7, 7, 2, '#c0f0ff');
        else if (w || k === 'blink') { g.r(x + 6, y + 8 - w, 4, 1, INK).r(x + 16, y + 8 - w, 4, 1, INK); if (w) g.p(x + 5, y + 8, INK).p(x + 10, y + 8, INK).p(x + 15, y + 8, INK).p(x + 20, y + 8, INK); }
        else g.r(x + 6, y + 6, 4, 4, '#fff').r(x + 16, y + 6, 4, 4, '#fff').r(x + 8, y + 7, 2, 3, hot ? '#ffe070' : INK).r(x + 17, y + 7, 2, 3, hot ? '#ffe070' : INK);
        if (!rob) g.r(x + 4, y + 3 - w, 7, 2, f === 11 ? '#c0a8ff' : '#c9c4d6').r(x + 15, y + 3 - w, 7, 2, '#ffffff');
        if (f === 4 && !hot) g.r(x + 3, y + 5, 9, 5, INK).r(x + 14, y + 5, 9, 5, INK).r(x + 11, y + 6, 4, 1, INK).r(x + 4, y + 6, 3, 1, '#7fc0e8').r(x + 15, y + 6, 3, 1, '#7fc0e8'); // anteojos de verano
        if (f < 6) g.p(x + 4, y + 11, '#f08a80').r(x + 3, y + 12, 3, 2, '#f08a80').r(x + 20, y + 12, 3, 2, '#f08a80');
        g.r(x + 10, y + 8, 6, 6, S[1]).e(x + 13, y + 11, 3, 2, S[2]).r(x + 10, y + 13, 6, 1, S[0]).p(x + 14, y + 10, '#ffffff'); if (rob) g.e(x + 13, y + 11, 2, 2, '#d6342f').p(x + 13, y + 10, '#ffd6cc');
        if (f === 5) { g.r(x + 13, y + 1, 12, 13, '#a9bccf').r(x + 13, y + 1, 1, 13, '#454f74').r(x + 21, y + 1, 4, 13, '#7384a6').r(x + 14, y + 2, 10, 1, '#e4f0f4').e(x + 18, y + 7, 3, 3, INK).e(x + 18, y + 7, 2, 2, '#ff3a2a').p(x + 17, y + 6, '#ffffff').p(x + 23, y + 3, INK).p(x + 23, y + 12, INK); }
        g.r(x + 5, y + 14, 16, 3, mus).r(x + 3, y + 13, 4, 3, mus).r(x + 19, y + 13, 4, 3, mix(mus, '#ffffff', .6)).r(x + 2, y + 12, 2, 2, musD).r(x + 22, y + 12, 2, 2, mix(mus, '#ffffff', .6)).r(x + 12, y + 14, 2, 3, musD).r(x + 6, y + 17, 14, 1, musD); if (w) g.r(x + 9, y + 18, 8, 2, rob ? '#4fd8ff' : '#7a1a28');
        if (rob) for (let i = 0; i < 7; i++) g.r(x + 5 + i * 2, y + 14, 1, 3, '#a9bccf');
        if (f >= 10) { const b = f === 11 ? '#e0d0ff' : '#ffffff'; g.r(x + 7, y + 18, 12, 5, b).r(x + 9, y + 23, 8, 4, b).r(x + 11, y + 27, 4, 2, b).r(x + 9, y + 18, 1, 7, musD).r(x + 14, y + 19, 1, 8, musD); } // barba de sabio
        // sombrero
        if (st === 2 && !rob && f < 10) g.r(x, y - 7, 26, 8, '#ffc43a').r(x + 3, y - 11, 20, 5, '#ffc43a').r(x + 11, y - 12, 4, 12, '#ffe070').r(x - 2, y, 30, 2, '#e8941f').r(x + 4, y - 9, 5, 2, '#fff3b0');
        else { const [a, b, d] = hatW; g.r(x + 1, y - 7, 24, 8, b).r(x + 1, y - 7, 5, 8, a).r(x + 1, y - 1, 24, 2, a).e(x + 4, y - 12, 6, 6, mix(a, b, .5)).e(x + 13, y - 14, 8, 7, d).e(x + 22, y - 12, 6, 6, d).r(x + 4, y - 12, 18, 7, b).r(x + 9, y - 7, 1, 5, a).r(x + 16, y - 8, 1, 6, mix(a, b, .5)).e(x + 14, y - 16, 4, 2, d); if (st === 4) { g.r(x, y - 3, 26, 5, '#ffc928').r(x, y - 3, 26, 1, '#fff3b0'); for (let i = 0; i < 5; i++) g.poly([[x + i * 6 - 1, y - 2], [x + i * 6 + 1, y - 8], [x + i * 6 + 3, y - 2]], '#ffc928').p(x + i * 6 + 1, y, '#d6342f'); } }
        if (f === 2) g.r(x + 1, y - 1, 24, 3, '#d6342f').r(x + 1, y - 1, 24, 1, '#ff8a6a').r(x + 24, y + 1, 4, 2, '#d6342f').r(x + 26, y + 3, 2, 4, '#9c1c30'); // vincha
        if (rob) g.r(x + 13, y - 24, 1, 6, '#454f74').e(x + 13, y - 24, 2, 2, hot ? '#ff4a2f' : '#8cff4a').p(x + 12, y - 25, '#ffffff');
        if (f === 10 || st === 7 && f < 10 && !rob) g.e(x + 13, y + 2, 3, 2, '#fff').e(x + 13, y + 2, 1, 1, f === 10 ? '#4fd8ff' : '#a02ad0');
        if (f === 11) g.poly([[x + 13, y - 3], [x + 16, y + 1], [x + 13, y + 5], [x + 10, y + 1]], '#ffe070').p(x + 13, y + 1, '#ffffff');
        g.outline(f === 11 ? '#8ae8ff' : f === 9 ? '#0f3a5a' : INK);
      });
      return f === 11 ? starfield(c, 3) : c;
    });
  }
  function starfield(c, seed) { return mk(c.width, c.height, g => { g.img(c, 0, 0); g.c.globalCompositeOperation = 'source-atop'; const r = seeded(seed); for (let i = 0; i < c.width * c.height / 26; i++) { const x = r() * c.width | 0, y = r() * c.height | 0; g.c.globalAlpha = .4 + r() * .6; g.p(x, y, r() > .6 ? '#ffffff' : r() > .5 ? '#ff9ae0' : '#8ae8ff'); } g.c.globalAlpha = 1; }); }

  // ---------- Cuerpo (110x70; el centro es x=55 y el cuello y=27) ----------
  const body = f => memo('b' + f, () => {
    const o = f === 11 ? '#8ae8ff' : f === 9 ? '#0f3a5a' : INK, c = mk(110, 72, g => {
      const x = 55, S = skin(f), scarf = () => g.r(x - 9, 27, 18, 5, '#d6342f').r(x - 9, 31, 18, 1, '#9c1c30').poly([[x - 5, 31], [x + 6, 31], [x + 1, 39]], '#d6342f').r(x - 3, 28, 6, 1, '#ff8a6a'), apron = (y, w = 24) => { g.r(x - w / 2 + 1, y, w, 72 - y, '#fff0cc').r(x - w / 2 + 1, y, w, 1, '#d9ae78').r(x - 7, y + 6, 3, 2, '#d6342f').r(x + 5, y + 9, 5, 3, '#f0b080'); };
      if (f === 1) g.l(x - 24, 62, x - 13, 26, INK, 7).l(x - 24, 62, x - 13, 26, '#d08e4e', 5).l(x - 25, 60, x - 15, 28, '#efbf78').r(x - 14, 19, 4, 6, '#7a3f28');
      if (f < 2) { g.e(x, 44, 19, 16, '#ffffff').r(x - 19, 42, 38, 30, '#ffffff').r(x - 19, 40, 8, 32, '#c9c4d6').r(x - 11, 34, 3, 38, '#e4e0ee').r(x + 12, 44, 6, 28, '#f4f2fa'); scarf(); apron(48); for (let i = 0; i < 2; i++) g.r(x + 9, 38 + i * 6, 2, 2, '#a8a2ba'); }
      else if (f < 6) { // músculo
        const m = Math.min(3, f - 1), w = [22, 27, 32][m - 1], b = [15, 17, 19][m - 1];
        g.poly([[x - 8, 27], [x + 8, 27], [x + w - 2, 37], [x - w + 2, 37]], S[1]).e(x - w + 3, 38, 6 + m, 6 + m, S[0]).e(x + w - 3, 38, 6 + m, 6 + m, S[1]);
        g.poly([[x - w, 35], [x + w, 35], [x + w - 3, 48], [x + b, 72], [x - b, 72], [x - w + 3, 48]], S[1]).poly([[x - w, 35], [x - w + 7, 35], [x - b + 5, 72], [x - b, 72], [x - w + 3, 48]], S[0]);
        const pec = [9, 11, 13][m - 1]; g.e(x - pec + 1, 42, pec - 1, 5 + m, S[2]).e(x + pec - 1, 42, pec - 1, 5 + m, S[2]).e(x - pec + 1, 41, pec - 2, 4 + m, S[1]).e(x + pec - 1, 41, pec - 2, 4 + m, S[1]).r(x - pec * 2 + 3, 46 + m, pec * 2 - 4, 1, S[0]).r(x + 2, 46 + m, pec * 2 - 4, 1, S[0]).r(x, 36, 1, 34, S[0]);
        if (m > 1) for (let i = 0; i < 3; i++) g.r(x - 9, 53 + i * 6, 8, 4, S[2]).r(x + 2, 53 + i * 6, 8, 4, S[2]).r(x - 9, 56 + i * 6, 8, 1, S[0]).r(x + 2, 56 + i * 6, 8, 1, S[0]);
        if (m === 1) g.poly([[x - 12, 32], [x - 7, 32], [x - 4, 40], [x + 5, 40], [x + 8, 32], [x + 13, 32], [x + 15, 46], [x + 16, 72], [x - 15, 72], [x - 14, 46]], '#ffffff').poly([[x - 12, 32], [x - 9, 32], [x - 10, 72], [x - 15, 72], [x - 14, 46]], '#c9c4d6'); // la musculosa
        if (m === 2) g.poly([[x - 14, 32], [x - 10, 32], [x - 7, 44], [x - 11, 50], [x - 15, 46]], '#ffffff').poly([[x + 11, 32], [x + 15, 32], [x + 16, 45], [x + 12, 51], [x + 9, 44]], '#ffffff').poly([[x - 16, 60], [x - 9, 56], [x - 2, 62], [x + 6, 57], [x + 16, 61], [x + 17, 72], [x - 16, 72]], '#ffffff'); // remera rota
        if (m === 3) g.e(x + 24, 38, 3, 3, '#d6342f').e(x + 24, 38, 2, 2, '#ffc43a').p(x + 24, 38, '#d6342f').r(x - 22, 47, 1, 5, S[0]).r(x + 21, 46, 1, 5, S[0]); // tatuaje de pizza y venas
        if (f === 5) { g.poly([[x + 4, 34], [x + w, 35], [x + w - 3, 48], [x + b, 72], [x + 4, 72]], '#a9bccf').poly([[x + w - 6, 35], [x + w, 35], [x + w - 3, 48], [x + b, 72], [x + b - 5, 72]], '#7384a6').r(x + 4, 34, 1, 38, '#454f74').e(x + w - 3, 38, 9, 9, '#7384a6').e(x + w - 4, 37, 7, 7, '#a9bccf').e(x + w - 6, 35, 3, 2, '#ffffff'); for (let i = 0; i < 4; i++) g.p(x + 8, 40 + i * 8, INK).r(x + 11, 52 + i * 5, 7, 2, '#454f74'); g.e(x, 45, 5, 5, INK).e(x, 45, 4, 4, '#ffc43a').e(x, 45, 2, 2, '#ffffff').p(x - 2, 44, '#d6342f').p(x + 2, 47, '#d6342f'); }
        scarf(); apron(m === 1 ? 52 : 64, m === 1 ? 26 : 30);
      } else if (f < 10) { // robot
        const [d, n, l] = S, w = 25; g.r(x - 6, 26, 12, 6, '#454f74').r(x - 6, 28, 12, 1, '#a9bccf').poly([[x - w + 5, 32], [x + w - 5, 32], [x + w, 38], [x + w - 5, 72], [x - w + 5, 72], [x - w, 38]], n).poly([[x - w + 5, 32], [x - w + 10, 32], [x - w + 8, 72], [x - w + 5, 72], [x - w, 38]], d).r(x - w + 9, 33, w * 2 - 18, 1, l).r(x + w - 8, 38, 2, 32, l);
        g.e(x - w, 38, 7, 7, d).e(x + w, 38, 7, 7, n).e(x + w - 1, 36, 4, 3, l); for (const a of [-17, 17]) for (const b of [37, 66]) g.r(x + a, b, 2, 2, d).p(x + a, b, '#ffffff');
        g.e(x, 45, 11, 10, INK).e(x, 45, 10, 9, '#fff8e8').ring(x, 45, 8, 7, '#d6342f', 1, 5, 7).ring(x, 45, 8, 7, '#d6342f', 1, 0, .6).ring(x, 45, 8, 7, '#7384a6', 1, 2.6, 4.9).l(x, 46, x + 5, 41, '#d6342f').e(x, 46, 1, 1, INK); // termostato
        for (let i = 0; i < 3; i++) g.r(x - 8 + i * 6, 58, 4, 3, INK).r(x - 7 + i * 6, 59, 2, 1, ['#8cff4a', '#ffc43a', '#ff5a44'][i]); apron(64, 32); g.r(x - 9, 30, 18, 3, '#d6342f').r(x - 9, 32, 18, 1, '#9c1c30');
      } else { // ascendido y cósmico
        const T = f === 11 ? ['#1a0a4a', '#3a1a8a', '#6a3ad0'] : ['#b8500f', '#f28a1f', '#ffc05a'];
        g.poly([[x - 7, 27], [x + 7, 27], [x + 17, 34], [x - 17, 34]], S[1]).e(x - 16, 39, 6, 6, S[0]).e(x + 16, 39, 6, 6, S[1]).poly([[x - 18, 36], [x + 18, 36], [x + 14, 72], [x - 14, 72]], S[1]).poly([[x - 18, 34], [x - 6, 32], [x + 16, 56], [x + 16, 72], [x - 16, 72]], T[1]).poly([[x - 18, 34], [x - 12, 33], [x - 9, 72], [x - 16, 72]], T[0]); for (let i = 0; i < 4; i++) g.l(x - 11 + i * 5, 40 + i * 5, x - 8 + i * 6, 71, T[i & 1 ? 0 : 2]);
        for (let i = 0; i < 9; i++) { const a = .5 + i * .27; g.e(x + Math.cos(a) * 11, 33 + Math.sin(a) * 13, 1, 1, i === 4 ? '#ffc43a' : f === 11 ? '#8ae8ff' : '#7a3f28'); }
      }
      g.outline(o);
    });
    return f === 11 ? starfield(c, 9) : c;
  });
  const lotus = f => memo('l' + f, () => { const S = skin(f), T = f === 11 ? ['#1a0a4a', '#3a1a8a', '#6a3ad0'] : ['#b8500f', '#f28a1f', '#ffc05a'], c = mk(76, 26, g => { g.e(38, 9, 24, 7, T[1]).e(16, 13, 14, 6, T[1]).e(60, 13, 14, 6, T[1]).e(16, 16, 13, 3, T[0]).e(60, 16, 13, 3, T[0]).l(14, 9, 30, 12, T[2], 2).l(62, 9, 46, 12, T[2], 2).e(31, 17, 9, 3, S[1]).e(46, 17, 9, 3, S[1]).e(31, 18, 8, 2, S[0]).e(25, 16, 2, 1, S[2]).e(52, 16, 2, 1, S[2]); g.outline(f === 11 ? '#8ae8ff' : INK); }); return f === 11 ? starfield(c, 4) : c; });

  // ---------- Brazos ----------
  const SHO = [17, 17, 22, 27, 32, 32, 25, 25, 25, 25, 17, 17];
  function arm(g, f, sx, sy, hx, hy, left, hot, rig) {
    const S = skin(f, hot), rob = robot(f) || f === 5 && !left, M = f === 5 ? METAL : S, out = rig ? 0 : [9, 9, 11, 14, 17, 17, 12, 12, 12, 12, 9, 9][f], ex = (sx + hx) / 2 + (left ? -out : out), ey = (sy + hy) / 2 + 4, o = f === 11 ? '#8ae8ff' : INK;
    if (f === 11) { g.e(hx, hy, 6, 6, o).e(hx, hy, 5, 5, S[1]).e(hx, hy, 3, 3, S[2]).e(hx + 1, hy - 1, 1, 1, '#ffffff'); return; } // la mano invisible no necesita brazo
    if (rob) { g.l(sx, sy, ex, ey, o, 9).l(ex, ey, hx, hy, o, 7).l(sx, sy, ex, ey, left ? M[0] : M[1], 7).l(ex, ey, hx, hy, left ? M[0] : M[1], 5).l(sx, sy - 1, ex, ey - 1, M[2], 1).l(ex, ey - 1, hx, hy - 1, M[2], 1).e(ex, ey, 5, 5, o).e(ex, ey, 4, 4, '#7384a6').e(ex, ey, 1, 1, '#d6342f').e(hx, hy, 5, 5, o).e(hx, hy, 4, 4, '#454f74').r(hx - 3, hy + 2, 2, 4, M[1]).r(hx + 2, hy + 2, 2, 4, M[1]).e(hx, hy - 1, 2, 1, '#4fd8ff'); return; }
    const cl = f < 2, up = [4, 4, 5, 7, 8, 8][f] || 4, lo = [3, 3, 4, 5, 6, 6][f] || 3, w = left ? '#d8d4e4' : '#ffffff', s = left ? mix(S[1], S[0], .5) : S[1];
    g.limb(sx, sy, ex, ey, o, up + 1).limb(ex, ey, hx, hy, o, lo + 1).limb(sx, sy, ex, ey, cl ? w : s, up).limb(ex, ey, hx, hy, f === 0 ? w : s, lo);
    if (f >= 3 && f < 6) { const bx = (sx + ex) / 2, by = (sy + ey) / 2 - 2; g.e(bx, by, up - 2, up - 3, S[2]).l(ex, ey, hx, hy - 1, S[0]); }
    if (f === 1) { const mx = (sx + ex) / 2, my = (sy + ey) / 2; g.limb(mx, my, ex, ey, s, 4).e(mx, my, 5, 4, INK).e(mx, my, 4, 3, w); } if (f === 10) g.e(hx, hy, 6, 6, '#fff3b0');
    g.e(hx, hy, f >= 3 ? 5 : 4, f >= 3 ? 5 : 4, INK).e(hx, hy, f >= 3 ? 4 : 3, f >= 3 ? 4 : 3, S[1]).e(hx + 1, hy - 1, 1, 1, S[2]);
  }
  // Lo que hacen los brazos de más
  const PROPS = [
    (g, x, y, t) => g.l(x - 11, y + 2, x + 11, y - 3, INK, 7).l(x - 11, y + 2, x + 11, y - 3, '#d08e4e', 5).l(x - 9, y, x + 9, y - 4, '#efbf78').r(x - 14, y + 1, 3, 3, '#7a3f28').r(x + 12, y - 5, 3, 3, '#7a3f28'),
    (g, x, y, t) => { const k = Math.abs(Math.sin(t * 6)); g.img(pizzaSprite(Game.S.recipe, { rx: 13, ry: Math.max(2, Math.round(2 + k * 8)), th: 2 }), x - 15, y - 14 - k * 5); },
    (g, x, y) => g.e(x, y - 4, 5, 5, INK).e(x, y - 4, 4, 4, '#7a3f28').r(x - 3, y - 9, 7, 2, '#4c9a3f').l(x + 1, y - 8, x + 5, y - 15, '#a9bccf', 2),
    (g, x, y, t) => { g.r(x - 4, y - 12, 9, 13, INK).r(x - 3, y - 11, 7, 11, '#bfe8fb').r(x - 3, y - 11 + (t * 6 % 9 | 0), 7, 1, '#3a7ccb').p(x, y - 1, '#ffffff'); },
    (g, x, y) => g.l(x, y, x + 3, y - 12, INK, 4).l(x, y, x + 3, y - 12, '#7384a6', 2).e(x + 4, y - 14, 5, 4, INK).e(x + 4, y - 14, 4, 3, '#d6342f'),
    (g, x, y, t) => { g.r(x - 5, y - 10, 10, 11, INK).r(x - 4, y - 9, 8, 9, '#ffc43a').r(x - 4, y - 9, 8, 2, '#fff3b0').p(x - 1, y - 5, '#b8640f').p(x + 2, y - 3, '#b8640f'); },
  ];
  function extra(g, o) {
    const n = PAIRS[o.f], fast = o.act !== 'idle' ? 2.4 : 1; for (let j = n - 1; j >= 0; j--) for (const s of [-1, 1]) {
      const i = j * 2 + (s > 0), a = o.t * fast * (1.6 + j * .4) + i * 1.7, hx = Math.round(o.cx + s * ([54, 52, 34][j]) + Math.cos(a) * 3), hy = Math.round(o.y - [18, 46, 70][j] + Math.sin(a * 1.3) * 4), sx = o.cx + s * (SHO[o.f] - 3 - j * 3), sy = o.y - 26 - j * 3;
      if (o.f < 10) PROPS[i](g, hx, hy, o.t + i); arm(g, o.f, sx, sy, hx, hy, s < 0, 0, 1);
      if (o.f === 10) g.e(hx, hy - 9, 3, 2, '#ffc43a').p(hx, hy - 9, '#d6342f').p(hx - 1, hy - 12, '#fff3b0');
      if (o.f === 11) g.img(pizzaSprite(['muzza', 'negro', 'oro', 'meteoro', 'anti', 'glitch'][i], { rx: 7, ry: 5, th: 2 }), hx - 9, hy - 18);
    }
  }
  // Aura detrás del cuerpo
  function aura(g, o) {
    const c = g.c, y = o.y - 44;
    if (o.f === 10 || o.f === 11) { const pal = o.f === 10 ? ['#ffe070', '#fff3b0', '#ffb04a'] : ['#8ae8ff', '#ff7ae8', '#c0a8ff']; c.globalAlpha = .16; g.e(o.cx, y, 56 + Math.sin(o.t * 2) * 3, 52, pal[0]); c.globalAlpha = .22; g.e(o.cx, y, 40, 38, pal[1]); c.globalAlpha = 1; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + o.t * .25, r0 = 46, r1 = 52 + (i % 3) * 5 + Math.sin(o.t * 3 + i) * 2; g.l(o.cx + Math.cos(a) * r0, y + Math.sin(a) * r0 * .92, o.cx + Math.cos(a) * r1, y + Math.sin(a) * r1 * .92, pal[i % 3], i % 3 ? 1 : 2); } }
    if (o.lv > 0 && o.f >= 4 && o.f < 10) { c.globalAlpha = .2; g.e(o.cx, y + 6, 40 + Math.sin(o.t * 20) * 3, 44, '#ffb02a'); c.globalAlpha = 1; }
  }
  const lift = (f, t) => f >= 10 ? 13 + Math.sin(t * 1.6) * 3 : f === 9 ? 3 + Math.sin(t * 2) * 1.5 : 0;
  // o: { f, cx, y (altura de la mesada + balanceo), t, k, st, lv, act, wob }
  function figure(g, o) {
    const c = g.c, y = o.y - lift(o.f, o.t); o = { ...o, y }; aura(g, o);
    const one = (dx, al) => { c.globalAlpha = al; c.drawImage(body(o.f), Math.round(o.cx - 55 + dx), Math.round(y - 62)); c.drawImage(head(o.k, o.st, o.f), Math.round(o.cx - 22 + o.wob + dx), Math.round(y - 83 + Math.sin(o.t * 2 + 1) * .8)); c.globalAlpha = 1; };
    extra(g, o); if (o.f === 9) { const d = 9 + Math.sin(o.t * 2.3) * 7; one(-d, .28); one(d, .28); one(0, Math.sin(o.t * 31) > .93 ? .55 : .92); } else one(0, 1);
    if (o.f === 9) { c.globalAlpha = .16; for (let q = 0; q < 26; q++) g.r(o.cx - 26, y - 78 + ((q * 3 + o.t * 14) % 78), 52, 1, '#ffffff'); c.globalAlpha = 1; }
    if (o.st === 5 || o.st === 6) { if (o.f < 10) g.ring(o.cx, y - 56, 21, 23, '#bfe8fb', 1).l(o.cx + 10, y - 74, o.cx + 15, y - 66, '#ffffff', 2); }
    if (o.halo || o.f >= 10) { const hy = y - 84 + Math.sin(o.t * 2); g.ring(o.cx, hy, 15, 3, '#b8640f', 2).ring(o.cx, hy, 14, 3, '#ffe070', 1); }
  }
  function front(g, o, h) { // brazos principales y piernas, delante de la mesada
    const y = o.y - lift(o.f, o.t), hot = o.lv >= 2;
    if (o.f >= 10) { g.c.globalAlpha = .3; g.e(o.cx, o.y + 1, 26, 3, '#200818'); g.c.globalAlpha = 1; g.img(lotus(o.f), o.cx - 38, y - 15); }
    const sh = SHO[o.f], sy = y - [25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 24, 24][o.f]; arm(g, o.f, o.cx - sh, sy, h.L[0], h.L[1], true, hot);
    if (h.tool === 'ladle') g.l(h.R[0], h.R[1], h.R[0] - 4, h.R[1] + 10, '#7384a6', 2).e(h.R[0] - 5, h.R[1] + 12, 4, 2, INK).e(h.R[0] - 5, h.R[1] + 12, 3, 1, '#d6342f'); if (h.tool === 'pala') g.l(h.L[0], h.L[1], h.R[0] + 14, h.R[1] - 2, INK, 4).l(h.L[0], h.L[1], h.R[0] + 14, h.R[1] - 2, '#d08e4e', 2);
    arm(g, o.f, o.cx + sh, sy, h.R[0], h.R[1], false, hot);
    if (robot(o.f) && (o.act === 'cheese' || o.act === 'top')) for (const s of [-1, 1]) { const ex = o.cx + s * 5, ey = y - 49; g.l(ex, ey, o.cx + s * 12 + Math.sin(o.t * 50) * 10, o.cy + 22, hot ? '#ff4a2f' : '#4fd8ff', 2).l(ex, ey, o.cx + s * 12 + Math.sin(o.t * 50) * 10, o.cy + 22, '#ffffff'); } // gratina con la vista
  }
  const portrait = f => memo('P' + f, () => mk(120, 104, g => { const o = { f, cx: 60, cy: 99, y: 99 + (f >= 10 ? 6 : 0), t: 1.2, k: 'n', st: 0, lv: 0, act: 'idle', wob: 0 }; figure(g, o); front(g, o, { L: [30, 97], R: [90, 97] }); }));
  return { figure, front, portrait, lift };
})();
